"use client";

import { getLeadsAction, Lead } from "@/app/actions/leads";
import Pagination from "@/components/shared/Pagination";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-hot-toast";
import {
  BiDownload,
  BiEnvelope,
  BiFile,
  BiGroup,
  BiRefresh,
  BiUser,
} from "react-icons/bi";

const PAGE_SIZE = 10;

function truncateWords(text: string, limit = 8): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= limit) return text;
  return words.slice(0, limit).join(" ") + "...";
}

function MessageCell({ message }: { message: string }) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const isLong = message.trim().split(/\s+/).length > 8;

  const handleEnter = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({ top: rect.top - 8, left: rect.left });
    setShow(true);
  };

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={handleEnter}
        onMouseLeave={() => setShow(false)}
        className="block max-w-xs truncate whitespace-nowrap overflow-hidden text-sm text-gray-700 cursor-default"
      >
        {truncateWords(message)}
      </span>
      {show &&
        isLong &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{
              top: coords.top,
              left: coords.left,
              transform: "translateY(-100%)",
            }}
            className="fixed z-50 w-64 rounded-lg bg-gray-900 px-3 py-2 text-xs text-white shadow-lg"
          >
            {message}
          </div>,
          document.body,
        )}
    </>
  );
}

const LeadsDetailsView = () => {
  const searchParams = useSearchParams();
  const highlightedLeadId = searchParams.get("leadId");

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // Scroll to and briefly highlight a lead opened from the topbar search
  useEffect(() => {
    if (!highlightedLeadId || leads.length === 0) return;
    const row = document.getElementById(`lead-row-${highlightedLeadId}`);
    row?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [highlightedLeadId, leads]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Cross-company — fetch a generous page of the most recent leads and
      // paginate/display client-side (same pattern as the Chats page), so
      // stat totals stay accurate across the whole fetched set.
      const response = await getLeadsAction(100, 0);
      if (response.ok && response.data) {
        setLeads(response.data.leads);
      } else {
        setError(response.error || "Failed to fetch leads");
        toast.error(response.error || "Failed to fetch leads");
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

  // Calculate statistics
  const totalLeads = leads.length;
  const withEmail = leads.filter((lead) => !!lead.email).length;
  const withName = leads.filter((lead) => !!lead.name).length;
  const totalProfiles = leads.length;

  const stats = [
    {
      title: "Total Leads",
      value: totalLeads,
      subtitle: "Complete contact information",
      icon: <BiUser size={20} />,
      color: "bg-primary/10",
      iconColor: "text-primary-dark",
    },
    {
      title: "With Email",
      value: withEmail,
      subtitle: "Email addresses collected",
      icon: <BiEnvelope size={20} />,
      color: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "With Name",
      value: withName,
      subtitle: "Names collected",
      icon: <BiGroup size={20} />,
      color: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      title: "Total Profiles",
      value: totalProfiles,
      subtitle: "All user profiles",
      icon: <BiFile size={20} />,
      color: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  const handleDownloadCSV = () => {
    if (leads.length === 0) {
      toast.error("No leads to download");
      return;
    }

    // Define headers
    const headers = [
      "ID",
      "Organization",
      "Name",
      "Email",
      "Phone",
      "Message",
      "Session ID",
      "Date",
    ];

    // Create CSV rows
    const csvRows = [
      headers.join(","), // Header row
      ...leads.map((lead) =>
        [
          `"${lead.id}"`,
          `"${lead.company_name || ""}"`,
          `"${lead.name || ""}"`,
          `"${lead.email || ""}"`,
          `"${lead.phone || ""}"`,
          `"${(lead.message || "").replace(/"/g, '""')}"`,
          `"${lead.session_id}"`,
          `"${new Date(lead.created_at).toLocaleString()}"`,
        ].join(","),
      ),
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `leads_export_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV download started");
  };

  return (
    <div className="flex flex-col gap-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Visitor Leads</h1>
            <p className="text-sm text-gray-500 mt-1">
              View and manage all visitor contact information collected across
              every organization&apos;s chatbot
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchLeads}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <BiRefresh size={18} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={handleDownloadCSV}
              disabled={leads.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-thunder-black text-white rounded-lg text-sm font-medium hover:bg-thunder-black/90 transition-colors disabled:opacity-50"
            >
              <BiDownload size={18} />
              Download CSV
            </button>
          </div>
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

      {/* Leads Table */}
      <div className="rounded border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Organization
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Inquiry
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Date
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
                        <div className="h-4 w-24 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-32 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-20 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-48 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-28 bg-gray-100 animate-pulse rounded"></div>
                      </td>
                    </tr>
                  ))
                : paginatedLeads.length > 0
                  ? paginatedLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        id={`lead-row-${lead.id}`}
                        className={`transition-colors ${
                          lead.id === highlightedLeadId
                            ? "bg-primary/10 hover:bg-primary/10"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">
                              {(lead.company_name || "?").charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate max-w-[140px]">
                                {lead.company_name || "Unknown"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {lead.name || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-700">
                            {lead.email || "N/A"}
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
                            <MessageCell message={lead.message} />
                          ) : (
                            <span className="text-sm text-gray-700">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">
                            {new Date(lead.created_at).toLocaleDateString()}
                          </div>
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
              <BiUser size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No leads captured yet
            </h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              Once any organization&apos;s chatbot starts capturing visitor
              information, they will appear here.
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
    </div>
  );
};

export default LeadsDetailsView;
