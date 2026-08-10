"use client";

import type { AdminChatVisitorSummary } from "@/app/actions/chat";
import Link from "next/link";
import { useState } from "react";
import { BiArrowBack, BiRefresh, BiSearch } from "react-icons/bi";

interface OrgVisitorListProps {
  visitors: AdminChatVisitorSummary[];
  selectedVisitorId: string | null;
  onSelect: (visitorId: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

function formatTitle(visitor: AdminChatVisitorSummary): string {
  if (visitor.lead_name?.trim()) return visitor.lead_name.trim();
  return visitor.visitor_id;
}

function getInitials(value: string): string {
  const clean = value.trim();
  if (!clean) return "V";
  const words = clean.split(/\s+/).slice(0, 2);
  if (words.length === 1) return words[0][0]?.toUpperCase() ?? "V";
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function formatTime(value: string | null): string {
  if (!value) return "";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleString();
}

const OrgVisitorList = ({
  visitors,
  selectedVisitorId,
  onSelect,
  onRefresh,
  loading = false,
}: OrgVisitorListProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

  const filtered = visitors
    .filter((v) => formatTitle(v).toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      const aTime = new Date(a.last_seen ?? a.first_seen ?? 0).getTime();
      const bTime = new Date(b.last_seen ?? b.first_seen ?? 0).getTime();
      return sortBy === "newest" ? bTime - aTime : aTime - bTime;
    });

  return (
    <div className="w-80 border-l border-t border-b border-gray-200 bg-white flex flex-col h-full">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Link
              href="/chats"
              title="Back to Chats"
              className="p-1.5 -ml-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <BiArrowBack size={18} />
            </Link>
            <h2 className="text-lg font-bold text-gray-900">Visitors</h2>
          </div>
          <button
            onClick={onRefresh}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <BiRefresh size={20} className={`text-gray-600 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="relative mb-3">
          <BiSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Sort by</span>
          <button
            onClick={() => setSortBy(sortBy === "newest" ? "oldest" : "newest")}
            className="text-gray-900 font-medium hover:text-gray-700"
          >
            {sortBy === "newest" ? "Newest" : "Oldest"}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {filtered.map((visitor) => {
          const title = formatTitle(visitor);
          return (
            <div
              key={visitor.visitor_id}
              onClick={() => onSelect(visitor.visitor_id)}
              className={`flex items-start gap-3 p-4 cursor-pointer transition-colors border-b border-gray-100 ${
                selectedVisitorId === visitor.visitor_id ? "bg-gray-100" : "hover:bg-gray-50"
              }`}
            >
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-700">
                  {getInitials(title)}
                </div>
                {visitor.lead_captured && (
                  <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">{title}</h3>
                  {visitor.session_count > 1 && (
                    <span className="shrink-0 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
                      {visitor.session_count}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <p className="truncate flex-1">{visitor.last_message || "No messages yet"}</p>
                  <span className="whitespace-nowrap">{formatTime(visitor.last_seen)}</span>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-400">
            <BiSearch size={28} />
            <p className="text-sm">
              {visitors.length === 0 ? "No visitors yet" : "No results found"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrgVisitorList;
