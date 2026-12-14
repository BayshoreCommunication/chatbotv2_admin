"use client";

import {
  getCompanyTokenUsageAction,
  type CompanyTokenUsage,
  type UsagePeriod,
} from "@/app/actions/tokenUsage";
import { FEATURES, formatTokens, formatUsd, PERIODS } from "@/lib/tokenUsage";
import { useEffect, useState } from "react";
import { BiChip } from "react-icons/bi";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartRange = "daily" | "monthly";

function Pulse({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-gray-100 ${className}`} />;
}

function SectionSkeleton() {
  return (
    <div className="rounded border border-gray-200 bg-white p-6" aria-busy="true">
      <Pulse className="mb-6 h-4 w-40" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {PERIODS.map((p) => (
          <Pulse key={p.key} className="h-24 rounded-lg" />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Pulse className="h-72 rounded-lg xl:col-span-3" />
        <Pulse className="h-72 rounded-lg xl:col-span-2" />
      </div>
    </div>
  );
}

function shortLabel(label: string, range: ChartRange): string {
  if (range === "monthly") {
    const [y, m] = label.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
  }
  const [y, m, d] = label.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function TokenUsageSection({ companyId }: { companyId: string }) {
  const [data, setData] = useState<CompanyTokenUsage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<UsagePeriod>("month");
  const [range, setRange] = useState<ChartRange>("daily");

  useEffect(() => {
    let cancelled = false;
    getCompanyTokenUsageAction(companyId).then((res) => {
      if (cancelled) return;
      if (res.ok) setData(res.data);
      else setError(res.error);
    });
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  if (error) {
    return (
      <div className="rounded border border-gray-200 bg-white p-6 text-sm text-red-600">
        Couldn&apos;t load token usage: {error}
      </div>
    );
  }
  if (!data) return <SectionSkeleton />;

  const selected = data.periods[period];
  const selectedLabel = PERIODS.find((p) => p.key === period)?.label ?? "";
  const points = (range === "daily" ? data.daily : data.monthly).map((p) => ({
    ...p,
    short: shortLabel(p.label, range),
  }));
  const featureRows = FEATURES.map((f) => ({
    ...f,
    usage: selected.by_feature[f.key],
  })).filter((f) => f.usage && f.usage.requests > 0);

  return (
    <div className="rounded border border-gray-200 bg-white p-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary-dark">
            <BiChip size={18} />
          </span>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-900">
              Token Usage
            </h2>
            <p className="text-xs text-gray-500">
              OpenAI usage and estimated cost
              {data.first_recorded
                ? ` · tracked since ${new Date(`${data.first_recorded}T00:00:00Z`).toLocaleDateString()}`
                : ""}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
          Costs are estimates
        </span>
      </div>

      {/* Period tiles — also pick the period for the breakdown below */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {PERIODS.map((p) => {
          const t = data.periods[p.key].totals;
          const active = p.key === period;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              aria-pressed={active}
              className={`rounded-lg border p-4 text-left transition-all ${
                active
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <p className="text-xs font-medium text-gray-500">{p.label}</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{formatTokens(t.total_tokens)}</p>
              <p className="mt-0.5 text-sm font-medium text-primary-dark">≈ {formatUsd(t.cost_usd)}</p>
            </button>
          );
        })}
      </div>

      {!data.first_recorded ? (
        <p className="mt-6 rounded-lg border border-dashed border-gray-200 py-10 text-center text-sm text-gray-500">
          No token usage recorded for this company yet.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
          {/* Chart */}
          <div className="rounded-lg border border-gray-100 p-4 xl:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-900">Usage over time</p>
              <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-medium">
                {(["daily", "monthly"] as ChartRange[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`rounded-md px-3 py-1 transition-colors ${
                      range === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {r === "daily" ? "Last 30 days" : "Last 12 months"}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={points} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="5 5" stroke="#e5e7eb" vertical={false} />
                  <XAxis
                    dataKey="short"
                    stroke="#9ca3af"
                    style={{ fontSize: "11px", fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                    minTickGap={12}
                  />
                  <YAxis
                    stroke="#9ca3af"
                    style={{ fontSize: "11px", fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => formatTokens(v)}
                    width={48}
                  />
                  <Tooltip
                    cursor={{ fill: "#f3f4f6" }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      fontSize: "13px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                    labelFormatter={(_, payload) => {
                      const label = payload?.[0]?.payload?.label as string | undefined;
                      return label ? shortLabel(label, range) + (range === "monthly" ? ` ${label.slice(0, 4)}` : "") : "";
                    }}
                    formatter={(value, _name, item) => [
                      `${formatTokens(Number(value))} tokens · ${formatUsd(Number(item?.payload?.cost_usd ?? 0))}`,
                      "Usage",
                    ]}
                  />
                  <Bar dataKey="total_tokens" fill="#00e0da" radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Breakdown for the selected period */}
          <div className="rounded-lg border border-gray-100 p-4 xl:col-span-2">
            <p className="text-sm font-semibold text-gray-900">Where it went</p>
            <p className="mb-4 text-xs text-gray-500">{selectedLabel}</p>

            {featureRows.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-400">No usage in this period.</p>
            ) : (
              <div className="space-y-4">
                {featureRows.map((f) => {
                  const share = selected.totals.total_tokens
                    ? (f.usage.total_tokens / selected.totals.total_tokens) * 100
                    : 0;
                  return (
                    <div key={f.key}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                        <span className="flex items-center gap-2 font-medium text-gray-800">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                          {f.label}
                        </span>
                        <span className="text-gray-500">
                          {formatTokens(f.usage.total_tokens)} ·{" "}
                          <span className="font-medium text-gray-800">{formatUsd(f.usage.cost_usd)}</span>
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(share, 1)}%`, backgroundColor: f.color }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-gray-400">
                        {f.usage.requests.toLocaleString()} calls · {formatTokens(f.usage.input_tokens)} in
                        {f.usage.cached_input_tokens > 0 && ` (${formatTokens(f.usage.cached_input_tokens)} cached)`}
                        {f.usage.output_tokens > 0 && ` · ${formatTokens(f.usage.output_tokens)} out`}
                      </p>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-gray-500">
                    {formatTokens(selected.totals.total_tokens)} ·{" "}
                    <span className="font-semibold text-gray-900">{formatUsd(selected.totals.cost_usd)}</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
