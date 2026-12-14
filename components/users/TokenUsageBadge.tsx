"use client";

import {
  getCompanyTokenUsageAction,
  type CompanyTokenUsage,
  type UsagePeriod,
} from "@/app/actions/tokenUsage";
import { formatTokens, formatUsd, PERIODS } from "@/lib/tokenUsage";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BiCheck, BiChevronDown, BiChip } from "react-icons/bi";

function PeriodMenu({
  value,
  onChange,
}: {
  value: UsagePeriod;
  onChange: (p: UsagePeriod) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const label = PERIODS.find((p) => p.key === value)?.label;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Token usage period"
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
          open
            ? "border-primary bg-white text-gray-900 ring-4 ring-primary/15"
            : "border-gray-200 bg-white text-gray-700 hover:border-primary/60 hover:text-gray-900"
        }`}
      >
        {label}
        <BiChevronDown
          size={16}
          className={`text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 z-30 mt-2 w-40 origin-top-right overflow-hidden rounded-xl border border-gray-100 bg-white p-1 shadow-lg shadow-gray-200/70"
          >
            {PERIODS.map((p) => {
              const selected = p.key === value;
              return (
                <li key={p.key} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(p.key);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      selected
                        ? "bg-primary/10 font-semibold text-gray-900"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {p.label}
                    {selected && <BiCheck size={16} className="text-primary-dark" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Token / estimated-cost summary with a period picker, for the user details header. */
export default function TokenUsageBadge({ companyId }: { companyId: string }) {
  const [data, setData] = useState<CompanyTokenUsage | null>(null);
  const [failed, setFailed] = useState(false);
  const [period, setPeriod] = useState<UsagePeriod>("all");

  useEffect(() => {
    let cancelled = false;
    getCompanyTokenUsageAction(companyId).then((res) => {
      if (cancelled) return;
      if (res.ok) setData(res.data);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const totals = data?.periods[period]?.totals;
  const loading = !failed && !totals;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.07] via-white to-white py-3 pl-3 pr-4 shadow-sm">
      <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-md shadow-primary/30">
        <BiChip size={22} />
      </span>

      <div className="flex items-stretch gap-4">
        <div className="min-w-[64px]">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Tokens</p>
          {loading ? (
            <span className="mt-1.5 block h-5 w-14 animate-pulse rounded bg-gray-200" />
          ) : (
            <p className="mt-0.5 text-lg font-bold leading-tight text-gray-900 tabular-nums">
              {failed ? "—" : formatTokens(totals!.total_tokens)}
            </p>
          )}
        </div>

        <span className="w-px bg-gray-200" aria-hidden="true" />

        <div className="min-w-[64px]">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Est. cost</p>
          {loading ? (
            <span className="mt-1.5 block h-5 w-14 animate-pulse rounded bg-gray-200" />
          ) : (
            <p className="mt-0.5 text-lg font-bold leading-tight text-primary-dark tabular-nums">
              {failed ? "—" : formatUsd(totals!.cost_usd)}
            </p>
          )}
        </div>
      </div>

      <div className="ml-1">
        <PeriodMenu value={period} onChange={setPeriod} />
      </div>
    </div>
  );
}
