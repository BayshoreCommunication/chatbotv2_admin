const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com";

export interface AdminProfileData {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "manager";
  is_active: boolean;
}

// GET /api/v1/admin/me already filters is_active=true server-side, so a null
// return here means "no longer a valid, active admin account" — same signal
// fetchUserProfile gives for company accounts.
export async function fetchAdminProfile(
  token: string
): Promise<AdminProfileData | null> {
  try {
    const res = await fetch(`${API_URL}/api/v1/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as AdminProfileData;
  } catch {
    return null;
  }
}
