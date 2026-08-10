"use client";

import {
  getSalesLeadsAction,
  updateSalesLeadStatusAction,
  SalesLead,
} from "@/app/actions/salesLeads";
import Pagination from "@/components/shared/Pagination";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  BiBuilding,
  BiCheckCircle,
  BiEnvelope,
  BiGroup,
  BiPhoneCall,
  BiRefresh,
  BiX,
} from "react-icons/bi";

const PAGE_SIZE = 10;

function truncateWords(text: string, limit = 8): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= limit) return text;
  return words.slice(0, limit).join(" ") + "...";
}

function MessageCell({ message, onClick }: { message: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block max-w-xs truncate whitespace-nowrap overflow-hidden text-left text-sm text-gray-700 hover:text-primary-dark hover:underline"
    >
      {truncateWords(message)}
    </button>
  );
}

const SalesLeadsDetailsView = () => {
  const [leads, setLeads] = useState<SalesLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewingLead, setViewingLead] = useState<SalesLead | null>(null);
  const [page, setPage] = useState(1);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch a generous page and paginate/display client-side (same pattern
      // as Chats/Leads/Users), so the stat totals stay accurate across the
      // whole fetched set rather than just the visible page.
      const response = await getSalesLeadsAction(100, 0);
      if (response.ok && response.data) {
        setLeads(response.data.leads);
      } else {
        setError(response.error || "Failed to fetch sales leads");
        toast.error(response.error || "Failed to fetch sales leads");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const totalPages = Math.max(1, Math.ceil(leads.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedLeads = useMemo(
    () => leads.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [leads, currentPage],
  );

  const applyStatus = (id: string, next: Partial<Pick<SalesLead, "is_connected" | "is_confirmed">>) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...next } : l)));
  };

  type LeadStatus = "not_connected" | "connected" | "confirmed";

  const statusOf = (lead: SalesLead): LeadStatus =>
    lead.is_confirmed ? "confirmed" : lead.is_connected ? "connected" : "not_connected";

  const STATUS_LABEL: Record<LeadStatus, string> = {
    not_connected: "Not Connected",
    connected: "Connected",
    confirmed: "Confirmed",
  };

  const handleStatusChange = async (lead: SalesLead, next: LeadStatus) => {
    const prevState = { is_connected: lead.is_connected, is_confirmed: lead.is_confirmed };
    const nextState =
      next === "confirmed"
        ? { is_connected: true, is_confirmed: true }
        : next === "connected"
          ? { is_connected: true, is_confirmed: false }
          : { is_connected: false, is_confirmed: false };

    applyStatus(lead.id, nextState);

    const res = await updateSalesLeadStatusAction(lead.id, nextState);
    if (res.ok && res.data) {
      applyStatus(lead.id, { is_connected: res.data.is_connected, is_confirmed: res.data.is_confirmed });
      toast.success(`Marked as ${STATUS_LABEL[next].toLowerCase()}`);
    } else {
      applyStatus(lead.id, prevState);
      toast.error(res.error || "Failed to update lead");
    }
  };

  const totalLeads = leads.length;
  const connectedCount = leads.filter((l) => l.is_connected).length;
  const confirmedCount = leads.filter((l) => l.is_confirmed).length;
  const pendingCount = leads.filter((l) => !l.is_connected).length;

  const stats = [
    {
      title: "Total Inquiries",
      value: totalLeads,
      subtitle: "Enterprise plan requests",
      icon: <BiBuilding size={20} />,
      color: "bg-primary/10",
      iconColor: "text-primary-dark",
    },
    {
      title: "Connected",
      value: connectedCount,
      subtitle: "Sales team has reached out",
      icon: <BiPhoneCall size={20} />,
      color: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Confirmed",
      value: confirmedCount,
      subtitle: "Moving forward with Enterprise",
      icon: <BiCheckCircle size={20} />,
      color: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Awaiting Contact",
      value: pendingCount,
      subtitle: "Not connected yet",
      icon: <BiGroup size={20} />,
      color: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="flex flex-col gap-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
            <p className="text-sm text-gray-500 mt-1">
              Enterprise plan inquiries submitted from the pricing page&apos;s
              Contact Sales form
            </p>
          </div>
          <button
            onClick={fetchLeads}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <BiRefresh size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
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
            <p className="mb-1 text-3xl font-bold text-gray-900">
              {loading ? (
                <span className="block h-8 w-16 bg-gray-100 animate-pulse rounded"></span>
              ) : (
                stat.value
              )}
            </p>
            <p className="text-xs text-gray-500">{stat.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Sales Leads Table */}
      <div className="rounded border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4">
                        <div className="h-4 w-32 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-40 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-24 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-48 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-28 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-24 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                    </tr>
                  ))
                : paginatedLeads.length > 0
                  ? paginatedLeads.map((lead) => (
                      <tr key={lead.id} className="transition-colors hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {lead.company_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {lead.company_size}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {lead.full_name}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <BiEnvelope size={12} />
                            {lead.email}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div
                            className={`text-sm ${
                              !lead.phone
                                ? "text-yellow-600 font-medium"
                                : "text-gray-700"
                            }`}
                          >
                            {lead.phone || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {lead.message ? (
                            <MessageCell
                              message={lead.message}
                              onClick={() => setViewingLead(lead)}
                            />
                          ) : (
                            <span className="text-sm text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">
                            {new Date(lead.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            value={statusOf(lead)}
                            onChange={(e) =>
                              handleStatusChange(lead, e.target.value as LeadStatus)
                            }
                            className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                              lead.is_confirmed
                                ? "bg-green-50 text-green-700"
                                : lead.is_connected
                                  ? "bg-blue-50 text-blue-700"
                                  : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            <option value="not_connected">Not Connected</option>
                            <option value="connected">Connected</option>
                            <option value="confirmed">Confirmed</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  : null}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {!loading && leads.length === 0 && (
          <div className="text-center py-20 bg-white">
            <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <BiEnvelope size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No messages yet
            </h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              Enterprise inquiries submitted from the pricing page will
              appear here.
            </p>
          </div>
        )}

        {!loading && leads.length > 0 && totalPages > 1 && (
          <div className="border-t border-gray-200 px-6 py-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {/* Full message modal */}
      {viewingLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setViewingLead(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {viewingLead.company_name}
                </h2>
                <p className="text-xs text-gray-500">
                  {viewingLead.full_name} · {viewingLead.email}
                </p>
              </div>
              <button
                onClick={() => setViewingLead(null)}
                className="shrink-0 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <BiX size={22} />
              </button>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
              {viewingLead.message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesLeadsDetailsView;
