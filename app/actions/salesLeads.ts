"use server";

import { auth } from "@/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com";

export interface SalesLead {
  id: string;
  full_name: string;
  email: string;
  company_name: string;
  company_size: string;
  phone: string | null;
  message: string | null;
  is_connected: boolean;
  is_confirmed: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface SalesLeadsData {
  leads: SalesLead[];
  total: number;
  limit: number;
  offset: number;
}

export interface SalesLeadsResponse {
  ok: boolean;
  data?: SalesLeadsData;
  error?: string;
}

async function getAuthToken() {
  const session = await auth();
  return (session?.user as any)?.accessToken;
}

export async function getSalesLeadsAction(
  limit: number = 20,
  offset: number = 0,
): Promise<SalesLeadsResponse> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    }).toString();

    const response = await fetch(`${API_URL}/api/v1/sales-leads/?${query}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to fetch sales leads" };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Error in getSalesLeadsAction:", error);
    return { ok: false, error: "Network error" };
  }
}

export async function updateSalesLeadStatusAction(
  leadId: string,
  status: { is_connected?: boolean; is_confirmed?: boolean },
): Promise<{ ok: boolean; data?: SalesLead; error?: string }> {
  const token = await getAuthToken();
  if (!token) return { ok: false, error: "Not authenticated" };

  try {
    const response = await fetch(`${API_URL}/api/v1/sales-leads/${leadId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(status),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { ok: false, error: errorData.detail || "Failed to update sales lead" };
    }

    const data = await response.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Error in updateSalesLeadStatusAction:", error);
    return { ok: false, error: "Network error" };
  }
}
