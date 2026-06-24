"use server";

import { auth, signIn, signOut } from "@/auth";
import { cookies } from "next/headers";
import { updateTag } from "next/cache";

const API = `${process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com"}/api/v1`;

// ── Types ─────────────────────────────────────────────────────────────────────

export type ActionResult = { success: boolean; message: string };
export type SigninResult = { ok: boolean; error?: string; redirectTo?: string };

// ── Step 1: Submit signup form → backend stores temp data + sends OTP ────────

export async function signupAction(data: {
  company_name: string;
  company_type: string;
  company_website: string;
  phone_number: string;
  email: string;
  password: string;
}): Promise<ActionResult> {
  try {
    const res = await fetch(`${API}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      cache: "no-store",
    });
    const body = await res.json();
    if (!res.ok) {
      return { success: false, message: body.detail || "Failed to send OTP." };
    }
    return {
      success: true,
      message: body.message || "OTP sent to your email.",
    };
  } catch {
    return { success: false, message: "Network error. Please try again." };
  }
}

// ── Step 2: Verify OTP → backend creates user + returns JWT ──────────────────

export async function verifyOTPAction(
  email: string,
  otp_code: string,
): Promise<ActionResult & { token?: string; user_id?: string }> {
  try {
    const res = await fetch(`${API}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp_code }),
      cache: "no-store",
    });
    const body = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: body.detail || "OTP verification failed.",
      };
    }
    // Save token in httpOnly cookie
    if (body.access_token) {
      const cookieStore = await cookies();
      cookieStore.set("access_token", body.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60,
        path: "/",
      });
      cookieStore.set("user_id", body.user_id || "", { path: "/" });
      cookieStore.set("company_name", body.company_name || "", { path: "/" });
    }
    return {
      success: true,
      message: body.message || "Account created successfully!",
      token: body.access_token,
      user_id: body.user_id,
    };
  } catch {
    return { success: false, message: "Network error. Please try again." };
  }
}

// ── Sign in via NextAuth Credentials → session maintained by NextAuth ─────────
// NextAuth's signIn() calls authorize() in auth.ts which hits the FastAPI backend.
// On success, NextAuth sets an encrypted JWT session cookie automatically.

export async function signinAction(
  prevState: SigninResult,
  formData: FormData,
): Promise<SigninResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const callbackUrl = (formData.get("callbackUrl") as string) || "/dashboard";

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    // Force the navbar's cached user-details fetch to refetch on the next render
    // instead of serving up to 120s of stale data from the previous session/user.
    updateTag("user_full_details");
    return { ok: true, redirectTo: callbackUrl };
  } catch (error: any) {
    // NextAuth throws a specific error string on failed credentials
    const msg: string = error?.message || "";
    if (
      msg.includes("CredentialsSignin") ||
      msg.includes("credentials") ||
      error?.type === "CredentialsSignin"
    ) {
      return { ok: false, error: "Invalid email or password." };
    }
    return { ok: false, error: "An error occurred. Please try again." };
  }
}

// ── Sign out ──────────────────────────────────────────────────────────────────

export async function signoutAction(): Promise<void> {
  await signOut({ redirectTo: "/sign-in" });
}

// ── Admin / Staff auth (super_admin, admin, manager) ──────────────────────────
// Goes through the same NextAuth instance, via the "admin-credentials" provider
// registered in auth.ts, which calls the backend's separate /api/v1/admin/signin.

export async function adminSigninAction(
  prevState: SigninResult,
  formData: FormData,
): Promise<SigninResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const callbackUrl = (formData.get("callbackUrl") as string) || "/dashboard";

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  try {
    await signIn("admin-credentials", {
      email,
      password,
      redirect: false,
    });
    return { ok: true, redirectTo: callbackUrl };
  } catch (error: any) {
    const msg: string = error?.message || "";
    if (
      msg.includes("CredentialsSignin") ||
      msg.includes("credentials") ||
      error?.type === "CredentialsSignin"
    ) {
      return { ok: false, error: "Invalid email or password." };
    }
    return { ok: false, error: "An error occurred. Please try again." };
  }
}

// ── Admin management (super admin only) ───────────────────────────────────────
// CRUD over the backend's /api/v1/admin/admins endpoints. The backend rejects
// these with 403 unless the signed-in admin's role is "super_admin".

export type AdminRole = "super_admin" | "admin" | "manager";

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface AdminDataResponse<T = unknown> {
  ok: boolean;
  data?: T | null;
  error?: string;
}

async function getAdminAuthToken() {
  const session = await auth();
  return (session?.user as any)?.accessToken as string | undefined;
}

async function parseAdminError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (typeof body?.detail === "string") return body.detail;
  } catch {
    // ignore parse failure
  }
  return fallback;
}

export async function getMyAdminProfileAction(): Promise<AdminDataResponse<AdminAccount>> {
  const token = await getAdminAuthToken();
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const res = await fetch(`${API}/admin/me`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false, error: await parseAdminError(res, "Failed to fetch admin profile.") };
    }
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}

export async function listAdminsAction(
  page: number = 1,
  pageSize: number = 10,
): Promise<AdminDataResponse<{ admins: AdminAccount[]; total: number; page: number; page_size: number }>> {
  const token = await getAdminAuthToken();
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const query = new URLSearchParams({ page: String(page), page_size: String(pageSize) }).toString();
    const res = await fetch(`${API}/admin/admins?${query}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false, error: await parseAdminError(res, "Failed to fetch admins.") };
    }
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}

export async function getAdminByIdAction(adminId: string): Promise<AdminDataResponse<AdminAccount>> {
  const token = await getAdminAuthToken();
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const res = await fetch(`${API}/admin/admins/${adminId}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false, error: await parseAdminError(res, "Failed to fetch admin.") };
    }
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}

export async function createAdminAction(data: {
  name: string;
  email: string;
  password: string;
  role?: "admin" | "manager";
}): Promise<AdminDataResponse<AdminAccount>> {
  const token = await getAdminAuthToken();
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const res = await fetch(`${API}/admin/admins`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      return { ok: false, error: await parseAdminError(res, "Failed to create admin.") };
    }
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}

export async function updateAdminAction(
  adminId: string,
  data: { name?: string; email?: string; password?: string; role?: "admin" | "manager"; is_active?: boolean },
): Promise<AdminDataResponse<AdminAccount>> {
  const token = await getAdminAuthToken();
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const res = await fetch(`${API}/admin/admins/${adminId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      return { ok: false, error: await parseAdminError(res, "Failed to update admin.") };
    }
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}

export async function deleteAdminAction(adminId: string): Promise<AdminDataResponse<null>> {
  const token = await getAdminAuthToken();
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const res = await fetch(`${API}/admin/admins/${adminId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      return { ok: false, error: await parseAdminError(res, "Failed to delete admin.") };
    }
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}
