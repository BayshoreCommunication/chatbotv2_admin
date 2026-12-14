"use server";

import { auth } from "@/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.bayshorecommunication.com";

// ── Types (mirror backend model/token_usage_model.py) ────────────────────────

export type UsagePeriod = "today" | "week" | "month" | "year" | "all";

export type UsageFeature =
  | "chat"
  | "lead_extraction"
  | "lead_summary"
  | "training"
  | "embeddings";

export type UsageTotals = {
  input_tokens: number;
  cached_input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  requests: number;
  /** Estimated — priced when the usage was recorded. */
  cost_usd: number;
};

export type CompanyUsageRow = {
  company_id: string;
  total_tokens: number;
  cost_usd: number;
};

export type TokenUsageOverview = {
  period: UsagePeriod;
  start_date: string | null;
  totals: UsageTotals;
  companies: CompanyUsageRow[];
};

export type UsagePoint = {
  /** YYYY-MM-DD for days, YYYY-MM for months. */
  label: string;
  total_tokens: number;
  cost_usd: number;
};

export type CompanyTokenUsage = {
  company_id: string;
  periods: Record<UsagePeriod, { totals: UsageTotals; by_feature: Record<string, UsageTotals> }>;
  daily: UsagePoint[];
  monthly: UsagePoint[];
  first_recorded: string | null;
};

type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; statusCode?: number };

// ── Fetch helper ──────────────────────────────────────────────────────────────

async function apiGet<T>(path: string): Promise<ActionResult<T>> {
  const session = (await auth()) as { user?: { accessToken?: string } } | null;
  const token = session?.user?.accessToken;
  if (!token) return { ok: false, error: "Not authenticated." };

  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const text = await res.text();
    let payload: unknown = null;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
    if (!res.ok) {
      const obj = (payload ?? {}) as Record<string, unknown>;
      const error =
        (typeof obj.detail === "string" ? obj.detail : "") ||
        (typeof obj.message === "string" ? obj.message : "") ||
        "Request failed.";
      return { ok: false, statusCode: res.status, error };
    }
    return { ok: true, data: payload as T };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unexpected error." };
  }
}

// ── Actions ───────────────────────────────────────────────────────────────────

/** GET /api/v1/admin/token-usage — every company's usage for one period. */
export async function getTokenUsageOverviewAction(
  period: UsagePeriod,
): Promise<ActionResult<TokenUsageOverview>> {
  return apiGet(`/api/v1/admin/token-usage?period=${period}`);
}

/** GET /api/v1/admin/token-usage/{companyId} — one company in detail. */
export async function getCompanyTokenUsageAction(
  companyId: string,
): Promise<ActionResult<CompanyTokenUsage>> {
  return apiGet(`/api/v1/admin/token-usage/${encodeURIComponent(companyId)}`);
}
