"use server";

import { auth } from "@/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com";

export interface Notification {
  id: string;
  company_id: string;
  company_name: string;
  company_email: string;
  type: string;
  title: string;
  message: string;
  lead_id: string | null;
  session_id: string | null;
  is_read: boolean;
  created_at: string;
}

async function getAuthToken() {
  const session = await auth();
  return (session?.user as any)?.accessToken;
}

// Cross-company — this is the admin panel, not a single company's dashboard.
// The company-scoped /api/v1/notifications/... endpoints require a
// `users`-collection token and always 401 for an admin session, so this
// hits the /admin/notifications endpoints instead.
export async function getNotificationsAction(
  limit: number = 20,
): Promise<{
  ok: boolean;
  data?: Notification[];
  error?: string;
}> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(
      `${API_URL}/api/v1/admin/notifications?limit=${limit}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch notifications" };
    }

    const data = await response.json();
    return { ok: true, data: data.notifications };
  } catch (error) {
    console.error("Error in getNotificationsAction:", error);
    return { ok: false, error: "Network error" };
  }
}

export async function getUnreadNotificationCountAction(): Promise<{
  ok: boolean;
  count?: number;
  error?: string;
}> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(`${API_URL}/api/v1/admin/notifications/unread-count`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch unread count" };
    }

    const data = await response.json();
    return { ok: true, count: data.count };
  } catch (error) {
    console.error("Error in getUnreadNotificationCountAction:", error);
    return { ok: false, error: "Network error" };
  }
}

export async function markAllNotificationsReadAction(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(`${API_URL}/api/v1/admin/notifications/mark-read`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to mark notifications read" };
    }

    return { ok: true };
  } catch (error) {
    console.error("Error in markAllNotificationsReadAction:", error);
    return { ok: false, error: "Network error" };
  }
}
