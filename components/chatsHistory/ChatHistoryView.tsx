"use client";

import {
  getAllChatSessionsAction,
  type AdminChatSessionSummary,
} from "@/app/actions/chat";
import Pagination from "@/components/shared/Pagination";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  BiBuilding,
  BiChevronRight,
  BiCheckCircle,
  BiMessageDetail,
  BiRefresh,
  BiSearch,
  BiUserVoice,
} from "react-icons/bi";

const PAGE_SIZE = 10;

interface OrgSummary {
  companyId: string;
  companyName: string;
  companyEmail: string;
  sessionCount: number;
  leadCount: number;
  lastActivity: string | null;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

const ChatHistoryView = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [sessions, setSessions] = useState<AdminChatSessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    const res = await getAllChatSessionsAction(100, 0);
    if (res.ok && res.data) {
      setSessions(res.data.sessions);
    } else {
      toast.error(res.error || "Failed to load chat sessions");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // One row per organization — this is the whole point: chat_sessions on
  // its own has no readable company identity, only company_id. Click an org
  // to drill into its visitors, then a visitor to see all their chat history.
  const organizations = useMemo(() => {
    const map = new Map<string, OrgSummary>();
    for (const s of sessions) {
      const existing = map.get(s.company_id);
      if (existing) {
        existing.sessionCount += 1;
        if (s.lead_captured) existing.leadCount += 1;
        if (!existing.lastActivity || (s.updated_at || "") > existing.lastActivity) {
          existing.lastActivity = s.updated_at;
        }
      } else {
        map.set(s.company_id, {
          companyId: s.company_id,
          companyName: s.company_name,
          companyEmail: s.company_email,
          sessionCount: 1,
          leadCount: s.lead_captured ? 1 : 0,
          lastActivity: s.updated_at,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      (b.lastActivity || "").localeCompare(a.lastActivity || ""),
    );
  }, [sessions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return organizations;
    return organizations.filter((o) => o.companyName.toLowerCase().includes(q));
  }, [organizations, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // Clamp instead of storing directly — keeps the page in range after a
  // search narrows the result set or a refresh shrinks the list, without a
  // separate effect just to re-sync it.
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const stats = [
    {
      title: "Total Chats",
      value: sessions.length,
      icon: <BiMessageDetail size={20} />,
      color: "bg-primary/10",
      iconColor: "text-primary-dark",
    },
    {
      title: "Organizations",
      value: organizations.length,
      icon: <BiBuilding size={20} />,
      color: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Leads Captured",
      value: sessions.filter((s) => s.lead_captured).length,
      icon: <BiCheckCircle size={20} />,
      color: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Human Takeover",
      value: sessions.filter((s) => s.human_takeover).length,
      icon: <BiUserVoice size={20} />,
      color: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="flex flex-col gap-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-2 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Chats</h1>
            <p className="text-sm text-gray-500 mt-1">
              Organized by organization — click one to see its visitors, then
              a visitor to see their full chat history
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <BiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search organization..."
                className="w-64 rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <button
              onClick={fetchSessions}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <BiRefresh size={18} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="rounded border border-gray-200 bg-white p-5 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.color}`}
              >
                <span className={stat.iconColor}>{stat.icon}</span>
              </div>
              <h3 className="text-sm font-medium text-gray-700">
                {stat.title}
              </h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {loading ? (
                <span className="block h-8 w-16 bg-gray-100 animate-pulse rounded"></span>
              ) : (
                stat.value
              )}
            </p>
          </div>
        ))}
      </div>

      {/* Organizations table */}
      <div className="rounded border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Organization
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Chats
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Leads Captured
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Last Activity
                </th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4">
                        <div className="h-4 w-40 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-12 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-12 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-32 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4" />
                    </tr>
                  ))
                : paginated.map((org) => (
                    <tr
                      key={org.companyId}
                      onClick={() => router.push(`/chats/${org.companyId}`)}
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-600">
                            {org.companyName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {org.companyName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {org.companyEmail}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {org.sessionCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {org.leadCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(org.lastActivity)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <BiChevronRight size={18} className="text-gray-300" />
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 bg-white">
            <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <BiMessageDetail size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No conversations found
            </h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              Try a different search term.
            </p>
          </div>
        )}

        {!loading && filtered.length > 0 && totalPages > 1 && (
          <div className="border-t border-gray-200 px-6 py-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatHistoryView;
