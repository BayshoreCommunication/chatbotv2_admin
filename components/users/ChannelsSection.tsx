"use client";

import {
  getCompanyChannelsAction,
  type AccountStatus,
  type ChannelAccount,
  type ChannelKey,
  type CompanyChannels,
} from "@/app/actions/companyChannels";
import { useEffect, useState, type ReactNode } from "react";
import { BiGlobe } from "react-icons/bi";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";

type Tone = "green" | "amber" | "red" | "gray";

const TONE: Record<Tone, { pill: string; dot: string }> = {
  green: { pill: "bg-green-50 text-green-700 ring-green-600/15", dot: "bg-green-500" },
  amber: { pill: "bg-amber-50 text-amber-700 ring-amber-600/15", dot: "bg-amber-500" },
  red: { pill: "bg-red-50 text-red-700 ring-red-600/15", dot: "bg-red-500" },
  gray: { pill: "bg-gray-100 text-gray-500 ring-gray-500/10", dot: "bg-gray-400" },
};

const ACCOUNT_STATUS: Record<AccountStatus, { label: string; tone: Tone }> = {
  active: { label: "Connected", tone: "green" },
  token_expired: { label: "Token expired", tone: "amber" },
  disconnected: { label: "Disconnected", tone: "red" },
};

const CHANNEL_META: Record<ChannelKey, { label: string; icon: ReactNode; iconClass: string }> = {
  messenger: {
    label: "Facebook",
    icon: <FaFacebookF size={18} />,
    iconClass: "bg-[#1877F2] text-white",
  },
  instagram: {
    label: "Instagram",
    icon: <FaInstagram size={20} />,
    iconClass: "bg-gradient-to-br from-[#feda75] via-[#d62976] to-[#4f5bd5] text-white",
  },
  whatsapp: {
    label: "WhatsApp",
    icon: <FaWhatsapp size={20} />,
    iconClass: "bg-[#25D366] text-white",
  },
};

/** Mongo hands back naive UTC datetimes, so treat a bare ISO string as UTC. */
function parseUtc(iso: string): Date {
  return new Date(/(Z|[+-]\d\d:?\d\d)$/.test(iso) ? iso : `${iso}Z`);
}

function timeAgo(iso: string | null): string {
  if (!iso) return "—";
  const then = parseUtc(iso).getTime();
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(then).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function shortDate(iso: string | null): string {
  if (!iso) return "—";
  return parseUtc(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function StatusPill({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${TONE[tone].pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${TONE[tone].dot}`} />
      {label}
    </span>
  );
}

function Tile({
  icon,
  iconClass,
  title,
  status,
  dimmed,
  children,
}: {
  icon: ReactNode;
  iconClass: string;
  title: string;
  status: { label: string; tone: Tone };
  dimmed: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col rounded-xl border p-4 transition-shadow hover:shadow-sm ${
        dimmed ? "border-dashed border-gray-200 bg-gray-50/60" : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl shadow-sm ${iconClass} ${
              dimmed ? "opacity-40 grayscale" : ""
            }`}
          >
            {icon}
          </span>
          <p className="text-sm font-semibold text-gray-900">{title}</p>
        </div>
        <StatusPill {...status} />
      </div>
      <div className="mt-4 flex-1 space-y-2 text-xs">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-gray-500">{label}</span>
      <span className="truncate text-right font-medium text-gray-800">{value}</span>
    </div>
  );
}

function channelStatus(accounts: ChannelAccount[]): { label: string; tone: Tone } {
  const active = accounts.filter((a) => a.status === "active").length;
  if (active > 1) return { label: `${active} connected`, tone: "green" };
  if (active === 1) return ACCOUNT_STATUS.active;
  if (accounts.some((a) => a.status === "token_expired")) return ACCOUNT_STATUS.token_expired;
  if (accounts.length) return ACCOUNT_STATUS.disconnected;
  return { label: "Not connected", tone: "gray" };
}

function SectionSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="h-5 w-16 animate-pulse rounded-full bg-gray-100" />
          </div>
          <div className="mt-5 space-y-2.5">
            <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-gray-100" />
            <div className="h-3 w-3/5 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ChannelsSection({ companyId }: { companyId: string }) {
  const [data, setData] = useState<CompanyChannels | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCompanyChannelsAction(companyId).then((res) => {
      if (cancelled) return;
      if (res.ok) setData(res.data);
      else setError(res.error);
    });
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const website = data?.website;
  const websiteStatus: { label: string; tone: Tone } = !website
    ? { label: "", tone: "gray" }
    : website.conversations > 0
      ? { label: "Live", tone: "green" }
      : website.customized
        ? { label: "No chats yet", tone: "amber" }
        : { label: "Not set up", tone: "gray" };

  return (
    <div className="rounded border border-gray-200 bg-white p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-900">
          Widget &amp; Channels
        </h2>
        {data && (
          <p className="text-xs text-gray-500">
            {[website && website.conversations > 0, ...data.channels.map((c) => c.accounts.some((a) => a.status === "active"))].filter(Boolean).length}
            {" "}of 4 live
          </p>
        )}
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      ) : !data || !website ? (
        <SectionSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Tile
            icon={<BiGlobe size={20} />}
            iconClass="bg-gradient-to-br from-primary to-primary-dark text-white"
            title="Website Widget"
            status={websiteStatus}
            dimmed={!website.customized && website.conversations === 0}
          >
            <Row
              label="Customized"
              value={
                website.customized
                  ? `Yes${website.embed_type ? ` · ${website.embed_type === "wordpress" ? "WordPress" : "Custom code"}` : ""}`
                  : "No"
              }
            />
            <Row label="Website chats" value={website.conversations.toLocaleString()} />
            <Row label="Last chat" value={timeAgo(website.last_chat_at)} />
          </Tile>

          {data.channels.map((c) => {
            const meta = CHANNEL_META[c.channel];
            return (
              <Tile
                key={c.channel}
                icon={meta.icon}
                iconClass={meta.iconClass}
                title={meta.label}
                status={channelStatus(c.accounts)}
                dimmed={c.accounts.length === 0}
              >
                {c.accounts.length === 0 ? (
                  <p className="text-gray-400">No {meta.label} account connected.</p>
                ) : (
                  <>
                    <ul className="space-y-1.5">
                      {c.accounts.map((a) => (
                        <li
                          key={a.external_id}
                          className="flex items-center justify-between gap-2"
                          title={`${ACCOUNT_STATUS[a.status].label} · since ${shortDate(a.connected_at)}`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${TONE[ACCOUNT_STATUS[a.status].tone].dot}`} />
                            <span className="truncate font-medium text-gray-800">
                              {a.name || a.external_id}
                            </span>
                          </span>
                          <span className="flex-shrink-0 text-gray-400">{shortDate(a.connected_at)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t border-gray-100 pt-2" />
                    <Row label="Chats" value={c.conversations.toLocaleString()} />
                    <Row label="Last chat" value={timeAgo(c.last_chat_at)} />
                  </>
                )}
              </Tile>
            );
          })}
        </div>
      )}
    </div>
  );
}
