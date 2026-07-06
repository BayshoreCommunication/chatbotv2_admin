const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com";

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "manager";
  is_active: boolean;
}

// GET /api/v1/admin/me already filters is_active=true server-side, so a null
// return here means "no longer a valid, active admin account" — same signal
// as fetchUserProfile returning null for a deactivated company account.
export async function fetchAdminProfile(token: string): Promise<AdminProfile | null> {
  try {
    const res = await fetch(`${API_URL}/api/v1/admin/me`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) return null;

    return (await res.json()) as AdminProfile;
  } catch (error) {
    console.error("Error fetching admin profile:", error);
    return null;
  }
}
