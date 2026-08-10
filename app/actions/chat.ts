"use server";

import { auth } from "@/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com";

export interface AdminChatMessage {
  role: string;
  content: string;
  timestamp: string | null;
}

export interface AdminChatSessionSummary {
  session_id: string;
  company_id: string;
  company_name: string;
  company_email: string;
  exchange_count: number;
  lead_captured: boolean;
  lead_name: string | null;
  human_takeover: boolean;
  last_message: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminChatSessionDetail extends AdminChatSessionSummary {
  visitor_id: string | null;
  lead_phone: string | null;
  lead_email: string | null;
  messages: AdminChatMessage[];
}

export interface AdminChatSessionsData {
  sessions: AdminChatSessionSummary[];
  total: number;
  limit: number;
  offset: number;
}

export interface AdminChatSessionsResponse {
  ok: boolean;
  data?: AdminChatSessionsData;
  error?: string;
}

export interface AdminChatSessionResponse {
  ok: boolean;
  data?: AdminChatSessionDetail;
  error?: string;
}

export interface AdminChatVisitorSummary {
  visitor_id: string;
  session_count: number;
  total_exchanges: number;
  lead_captured: boolean;
  lead_name: string | null;
  lead_email: string | null;
  lead_phone: string | null;
  last_message: string | null;
  first_seen: string | null;
  last_seen: string | null;
}

export interface AdminCompanyVisitorsData {
  company_id: string;
  company_name: string;
  company_email: string;
  visitors: AdminChatVisitorSummary[];
  total: number;
}

export interface AdminCompanyVisitorsResponse {
  ok: boolean;
  data?: AdminCompanyVisitorsData;
  error?: string;
}

async function getAuthToken() {
  const session = await auth();
  return (session?.user as any)?.accessToken;
}

export async function getAllChatSessionsAction(
  limit: number = 100,
  offset: number = 0,
): Promise<AdminChatSessionsResponse> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    }).toString();

    const response = await fetch(`${API_URL}/api/v1/admin/chats?${query}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch chat sessions" };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Error in getAllChatSessionsAction:", error);
    return { ok: false, error: "Network error" };
  }
}

export async function getChatSessionAction(
  companyId: string,
  sessionId: string,
): Promise<AdminChatSessionResponse> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(
      `${API_URL}/api/v1/admin/chats/${encodeURIComponent(companyId)}/${encodeURIComponent(sessionId)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch chat session" };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Error in getChatSessionAction:", error);
    return { ok: false, error: "Network error" };
  }
}

export async function getCompanyVisitorsAction(
  companyId: string,
): Promise<AdminCompanyVisitorsResponse> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(
      `${API_URL}/api/v1/admin/chats/${encodeURIComponent(companyId)}/visitors`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch visitors" };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Error in getCompanyVisitorsAction:", error);
    return { ok: false, error: "Network error" };
  }
}

export async function getVisitorSessionsAction(
  companyId: string,
  visitorId: string,
): Promise<AdminChatSessionsResponse> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(
      `${API_URL}/api/v1/admin/chats/${encodeURIComponent(companyId)}/visitors/${encodeURIComponent(visitorId)}/sessions`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch visitor sessions" };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Error in getVisitorSessionsAction:", error);
    return { ok: false, error: "Network error" };
  }
}

export interface AdminVisitorChatHistory {
  visitor_id: string;
  company_id: string;
  company_name: string;
  company_email: string;
  lead_name: string | null;
  lead_email: string | null;
  lead_phone: string | null;
  lead_captured: boolean;
  session_count: number;
  total_exchanges: number;
  messages: AdminChatMessage[];
}

export interface AdminVisitorChatHistoryResponse {
  ok: boolean;
  data?: AdminVisitorChatHistory;
  error?: string;
}

export async function getVisitorChatHistoryAction(
  companyId: string,
  visitorId: string,
): Promise<AdminVisitorChatHistoryResponse> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(
      `${API_URL}/api/v1/admin/chats/${encodeURIComponent(companyId)}/visitors/${encodeURIComponent(visitorId)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch visitor chat history" };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Error in getVisitorChatHistoryAction:", error);
    return { ok: false, error: "Network error" };
  }
}
