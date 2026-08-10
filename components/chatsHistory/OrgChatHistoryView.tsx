"use client";

import {
  getCompanyVisitorsAction,
  getVisitorChatHistoryAction,
  type AdminChatVisitorSummary,
  type AdminVisitorChatHistory,
} from "@/app/actions/chat";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import OrgChatBody from "./OrgChatBody";
import OrgInfoPanel from "./OrgInfoPanel";
import OrgVisitorList from "./OrgVisitorList";

interface OrgChatHistoryViewProps {
  companyId: string;
  companyName: string;
  companyEmail: string;
  initialVisitors: AdminChatVisitorSummary[];
}

const OrgChatHistoryView = ({
  companyId,
  companyName,
  companyEmail,
  initialVisitors,
}: OrgChatHistoryViewProps) => {
  const [visitors, setVisitors] = useState<AdminChatVisitorSummary[]>(initialVisitors);
  const [visitorsLoading, setVisitorsLoading] = useState(false);
  const [selectedVisitorId, setSelectedVisitorId] = useState<string | null>(
    initialVisitors[0]?.visitor_id ?? null,
  );
  const [history, setHistory] = useState<AdminVisitorChatHistory | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchVisitors = useCallback(async () => {
    setVisitorsLoading(true);
    const res = await getCompanyVisitorsAction(companyId);
    if (res.ok && res.data) {
      setVisitors(res.data.visitors);
    } else {
      toast.error(res.error || "Failed to refresh visitors");
    }
    setVisitorsLoading(false);
  }, [companyId]);

  useEffect(() => {
    if (!selectedVisitorId) {
      setHistory(null);
      return;
    }
    let cancelled = false;
    setHistoryLoading(true);
    getVisitorChatHistoryAction(companyId, selectedVisitorId).then((res) => {
      if (cancelled) return;
      if (res.ok && res.data) {
        setHistory(res.data);
      } else {
        toast.error(res.error || "Failed to load chat history");
        setHistory(null);
      }
      setHistoryLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [companyId, selectedVisitorId]);

  return (
    // @container: OrgInfoPanel is supplementary (unlike the list/body, which
    // are the actual chat viewer and must never shrink below a usable
    // width) — hide it below @7xl, mirroring the dashboard's own chat
    // history layout.
    <div className="@container flex h-[calc(100vh-115px)] bg-gray-50 rounded overflow-hidden">
      <OrgVisitorList
        visitors={visitors}
        selectedVisitorId={selectedVisitorId}
        onSelect={setSelectedVisitorId}
        onRefresh={fetchVisitors}
        loading={visitorsLoading}
      />

      <OrgChatBody history={history} loading={historyLoading} />

      <div className="hidden items-start pl-4 @7xl:flex">
        <OrgInfoPanel
          companyName={companyName}
          companyEmail={companyEmail}
          visitors={visitors}
          selectedHistory={history}
        />
      </div>
    </div>
  );
};

export default OrgChatHistoryView;
