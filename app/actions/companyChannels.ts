"use server";

import { auth } from "@/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com";

// ── Types (mirror backend schemas/admin_channels_schema.py) ──────────────────

export type ChannelKey = "messenger" | "instagram" | "whatsapp";
export type AccountStatus = "active" | "disconnected" | "token_expired";

export type WebsiteWidgetStatus = {
  customized: boolean;
  embed_type: string | null;
  settings_updated_at: string | null;
  conversations: number;
  last_chat_at: string | null;
};

export type ChannelAccount = {
  name: string;
  external_id: string;
  status: AccountStatus;
  connected_at: string | null;
};

export type ChannelStatus = {
  channel: ChannelKey;
  accounts: ChannelAccount[];
  conversations: number;
  last_chat_at: string | null;
};

export type CompanyChannels = {
  company_id: string;
  website: WebsiteWidgetStatus;
  channels: ChannelStatus[];
};

type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; statusCode?: number };

/** GET /api/v1/admin/users/{companyId}/channels — widget + Meta channel status. */
export async function getCompanyChannelsAction(
  companyId: string,
): Promise<ActionResult<CompanyChannels>> {
  const session = (await auth()) as { user?: { accessToken?: string } } | null;
  const token = session?.user?.accessToken;
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const res = await fetch(
      `${API_URL}/api/v1/admin/users/${encodeURIComponent(companyId)}/channels`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
    const payload = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok) {
      const detail = typeof payload?.detail === "string" ? payload.detail : "";
      return { ok: false, statusCode: res.status, error: detail || "Failed to load channels." };
    }
    return { ok: true, data: payload as unknown as CompanyChannels };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unexpected error." };
  }
}
