"use client";

import {
  getPlatformStatsAction,
  getSignupTrendsAction,
  type PlatformStats,
  type SignupTrendPeriod,
  type SignupTrends,
} from "@/app/actions/dashboard";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  BiBrain,
  BiBuildings,
  BiCheckShield,
  BiCrown,
  BiDollarCircle,
  BiRefresh,
  BiSolidWidget,
} from "react-icons/bi";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Kept in sync with dashboard/config/pricing.ts (the actual sold plans) —
// "free" is the 14-day trial tier every company starts on before checkout.
const PLAN_ORDER = ["free", "professional", "advanced", "enterprise"] as const;
const PLAN_LABELS: Record<string, string> = {
  free: "14-Day Free Trial",
  professional: "Professional",
  advanced: "Advanced",
  enterprise: "Enterprise",
};
const PLAN_COLORS: Record<string, string> = {
  free: "bg-gray-400",
  professional: "bg-blue-500",
  advanced: "bg-purple-500",
  enterprise: "bg-orange-500",
};

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

const DashboardDetailsView = () => {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [trendPeriod, setTrendPeriod] = useState<SignupTrendPeriod>("monthly");
  const [trends, setTrends] = useState<SignupTrends | null>(null);
  const [trendsLoading, setTrendsLoading] = useState(true);

  // Fetch logic lives inline in the effect (rather than a separately defined
  // useCallback referenced by name) so it's recognized as a standard "sync on
  // mount" data effect. `refreshKey` lets the button below re-trigger it.
  useEffect(() => {
    let ignore = false;

    (async () => {
      const res = await getPlatformStatsAction();
      if (ignore) return;

      if (res.ok) {
        setStats(res.data);
      } else {
        toast.error(res.error || "Failed to load platform stats");
      }

      setLoading(false);
      setRefreshing(false);
    })();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  // Separate effect keyed on the monthly/yearly toggle too, so switching
  // periods re-fetches without needing to touch the rest of the dashboard.
  useEffect(() => {
    let ignore = false;
    setTrendsLoading(true);

    (async () => {
      const res = await getSignupTrendsAction(trendPeriod);
      if (ignore) return;

      if (res.ok) {
        setTrends(res.data);
      } else {
        toast.error(res.error || "Failed to load sign-up trends");
      }

      setTrendsLoading(false);
    })();

    return () => {
      ignore = true;
    };
  }, [trendPeriod, refreshKey]);

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshKey((k) => k + 1);
  };

  const totalCompanies = stats?.total_companies ?? 0;
  const maxPlanCount = stats
    ? Math.max(1, ...PLAN_ORDER.map((p) => stats.plan_distribution[p] ?? 0))
    : 1;

  const kpiCards = [
    {
      title: "Total Users",
      value: totalCompanies,
      subtitle: "Companies signed up to the platform",
      icon: <BiBuildings size={22} />,
      color: "bg-primary/10",
      iconColor: "text-primary-dark",
    },
    {
      title: "Active Subscriptions",
      value: stats?.active_subscriptions ?? 0,
      subtitle: "On a paid plan, active or trialing",
      icon: <BiCrown size={22} />,
      color: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      title: "Monthly Revenue",
      value: `$${(stats?.monthly_revenue ?? 0).toLocaleString()}`,
      subtitle: "Recurring revenue this month",
      icon: <BiDollarCircle size={22} />,
      color: "bg-orange-50",
      iconColor: "text-orange-600",
    },
    {
      title: "Active Widgets",
      value: stats?.active_widgets ?? 0,
      subtitle: "Chat widgets live on a website",
      icon: <BiSolidWidget size={22} />,
      color: "bg-green-50",
      iconColor: "text-green-600",
    },
  ];

  const healthCards = [
    {
      title: "Verified Accounts",
      value: `${pct(stats?.verified_companies ?? 0, totalCompanies)}%`,
      subtitle: `${stats?.verified_companies ?? 0} of ${totalCompanies} companies`,
      icon: <BiCheckShield size={18} />,
      color: "text-green-600",
      bar: "bg-green-500",
      ratio: pct(stats?.verified_companies ?? 0, totalCompanies),
    },
    {
      title: "AI-Trained Bots",
      value: `${pct(stats?.trained_companies ?? 0, totalCompanies)}%`,
      subtitle: `${stats?.trained_companies ?? 0} of ${totalCompanies} companies`,
      icon: <BiBrain size={18} />,
      color: "text-purple-600",
      bar: "bg-purple-500",
      ratio: pct(stats?.trained_companies ?? 0, totalCompanies),
    },
    {
      title: "Avg. KB Score",
      value: `${(stats?.avg_kb_score ?? 0).toFixed(1)} / 100`,
      subtitle: "Average knowledge-base training score",
      icon: <BiBrain size={18} />,
      color: "text-primary-dark",
      bar: "bg-primary",
      ratio: Math.round(stats?.avg_kb_score ?? 0),
    },
  ];

  return (
    <div className="flex flex-col gap-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Platform-wide overview across all companies
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <BiRefresh size={18} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div
            key={card.title}
            className="rounded border border-gray-200 bg-white p-5 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.color}`}
              >
                <span className={card.iconColor}>{card.icon}</span>
              </div>
              <h3 className="text-sm font-medium text-gray-700">{card.title}</h3>
            </div>
            <p className="mb-1 text-3xl font-bold text-gray-900">
              {loading ? (
                <span className="block h-8 w-20 bg-gray-100 animate-pulse rounded"></span>
              ) : (
                card.value
              )}
            </p>
            <p className="text-xs text-gray-500">{card.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Chart + Plan Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sign-ups / Leads / Conversions Chart */}
        <div className="rounded border border-gray-200 bg-white p-6 lg:col-span-2">
          <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-900">Growth Trends</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Sign-ups, leads captured, and trial→paid conversions
              </p>
            </div>
            <div className="inline-flex items-center rounded-lg border border-gray-200 p-1">
              {(["monthly", "yearly"] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setTrendPeriod(period)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    trendPeriod === period
                      ? "bg-thunder-black text-white"
                      : "text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="h-80">
            {trendsLoading ? (
              <div className="h-full w-full animate-pulse rounded bg-gray-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trends?.points ?? []}
                  margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="5 5" stroke="#e5e7eb" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#9ca3af"
                    style={{ fontSize: "12px", fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#9ca3af"
                    style={{ fontSize: "13px", fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      fontSize: "13px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                    cursor={{ stroke: "#e5e7eb", strokeWidth: 1 }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
                    iconType="circle"
                  />
                  <Line
                    type="monotone"
                    dataKey="signups"
                    name="Sign-ups"
                    stroke="#00e0da"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: "#00e0da", strokeWidth: 2, stroke: "#fff" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="leads"
                    name="Leads"
                    stroke="#a855f7"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: "#a855f7", strokeWidth: 2, stroke: "#fff" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="conversions"
                    name="Conversions"
                    stroke="#f97316"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: "#f97316", strokeWidth: 2, stroke: "#fff" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Plan Distribution */}
        <div className="rounded border border-gray-200 bg-white p-6">
          <h2 className="mb-6 text-base font-bold text-gray-900">Plan Distribution</h2>
          <div className="space-y-4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-8 bg-gray-100 animate-pulse rounded"></div>
                ))
              : PLAN_ORDER.map((plan) => {
                  const count = stats?.plan_distribution[plan] ?? 0;
                  const widthPct = Math.max(4, Math.round((count / maxPlanCount) * 100));
                  return (
                    <div key={plan}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-700">
                          {PLAN_LABELS[plan]}
                        </span>
                        <span className="font-semibold text-gray-900">{count}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full ${PLAN_COLORS[plan]}`}
                          style={{ width: `${count > 0 ? widthPct : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
          </div>
        </div>
      </div>

      {/* Platform Health */}
      <div className="rounded border border-gray-200 bg-white p-6">
        <h2 className="mb-6 text-base font-bold text-gray-900">Platform Health</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {healthCards.map((card) => (
            <div key={card.title}>
              <div className="mb-2 flex items-center gap-2">
                <span className={card.color}>{card.icon}</span>
                <h3 className="text-sm font-medium text-gray-700">{card.title}</h3>
              </div>
              <p className="mb-1 text-2xl font-bold text-gray-900">
                {loading ? (
                  <span className="block h-7 w-16 bg-gray-100 animate-pulse rounded"></span>
                ) : (
                  card.value
                )}
              </p>
              <p className="mb-2 text-xs text-gray-500">{card.subtitle}</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${card.bar}`}
                  style={{ width: `${loading ? 0 : Math.min(100, card.ratio)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardDetailsView;
