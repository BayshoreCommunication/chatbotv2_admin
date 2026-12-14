import type { UsageFeature, UsagePeriod } from "@/app/actions/tokenUsage";

export const PERIODS: { key: UsagePeriod; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "year", label: "This Year" },
  { key: "all", label: "All Time" },
];

export const FEATURES: { key: UsageFeature; label: string; color: string }[] = [
  { key: "chat", label: "Chatbot replies", color: "#00e0da" },
  { key: "lead_extraction", label: "Lead extraction", color: "#a855f7" },
  { key: "lead_summary", label: "Lead summaries", color: "#f97316" },
  { key: "training", label: "AI training", color: "#3b82f6" },
  { key: "embeddings", label: "Embeddings", color: "#94a3b8" },
];

/** 950 → "950", 12_400 → "12.4K", 3_250_000 → "3.25M". */
export function formatTokens(n: number): string {
  if (n >= 1_000_000_000) return `${trim(n / 1_000_000_000)}B`;
  if (n >= 1_000_000) return `${trim(n / 1_000_000)}M`;
  if (n >= 1_000) return `${trim(n / 1_000)}K`;
  return String(n);
}

function trim(v: number): string {
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.?0+$/, "");
}

/** Small amounts keep enough decimals to not read as $0.00. */
export function formatUsd(n: number): string {
  if (n === 0) return "$0.00";
  if (n < 0.0001) return "<$0.0001";
  if (n < 1) return `$${n.toFixed(4)}`;
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
