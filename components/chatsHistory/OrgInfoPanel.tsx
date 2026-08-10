"use client";

import type { AdminChatVisitorSummary, AdminVisitorChatHistory } from "@/app/actions/chat";
import {
  BiCheckCircle,
  BiEnvelope,
  BiMessageDetail,
  BiPhone,
  BiUser,
} from "react-icons/bi";

interface OrgInfoPanelProps {
  companyName: string;
  companyEmail: string;
  visitors: AdminChatVisitorSummary[];
  selectedHistory: AdminVisitorChatHistory | null;
}

const OrgInfoPanel = ({
  companyName,
  companyEmail,
  visitors,
  selectedHistory,
}: OrgInfoPanelProps) => {
  const totalChats = visitors.reduce((sum, v) => sum + v.session_count, 0);
  const leadsCaptured = visitors.filter((v) => v.lead_captured).length;

  return (
    <div className="w-72 shrink-0 flex flex-col gap-5 @7xl:w-80">
      {/* Organization */}
      <div className="rounded border border-gray-200 bg-white overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-gray-200 @7xl:px-6 @7xl:py-4">
          <h2 className="text-base font-bold text-gray-900">Organization</h2>
        </div>
        <div className="p-4 @7xl:p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-600">
              {companyName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{companyName}</p>
              <p className="text-xs text-gray-500 truncate">{companyEmail}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-gray-50 p-2.5">
              <p className="text-lg font-bold text-gray-900">{visitors.length}</p>
              <p className="text-[11px] text-gray-500">Visitors</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-2.5">
              <p className="text-lg font-bold text-gray-900">{totalChats}</p>
              <p className="text-[11px] text-gray-500">Chats</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-2.5">
              <p className="text-lg font-bold text-gray-900">{leadsCaptured}</p>
              <p className="text-[11px] text-gray-500">Leads</p>
            </div>
          </div>
        </div>
      </div>

      {/* Selected visitor's lead info */}
      <div className="rounded border border-gray-200 bg-white overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-gray-200 @7xl:px-6 @7xl:py-4">
          <h2 className="text-base font-bold text-gray-900">Visitor Info</h2>
        </div>
        <div className="p-4 @7xl:p-5">
          {!selectedHistory ? (
            <p className="text-sm text-gray-400">Select a visitor to see their details.</p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                  <BiUser size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Lead name</p>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {selectedHistory.lead_name || "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                  <BiEnvelope size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {selectedHistory.lead_email || "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                  <BiPhone size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {selectedHistory.lead_phone || "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                  <BiMessageDetail size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Sessions</p>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedHistory.session_count}
                  </p>
                </div>
              </div>
              {selectedHistory.lead_captured && (
                <div className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                  <BiCheckCircle size={14} />
                  Lead captured
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrgInfoPanel;
