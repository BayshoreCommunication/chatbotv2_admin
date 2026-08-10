"use client";

import type { AdminVisitorChatHistory } from "@/app/actions/chat";
import { useEffect, useRef } from "react";
import { BiCheckCircle, BiMessageDetail } from "react-icons/bi";

interface OrgChatBodyProps {
  history: AdminVisitorChatHistory | null;
  loading: boolean;
}

function getTitle(history: AdminVisitorChatHistory): string {
  if (history.lead_name?.trim()) return history.lead_name.trim();
  return history.visitor_id;
}

function formatTimestamp(value: string | null): string {
  if (!value) return "";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleString();
}

const OrgChatBody = ({ history, loading }: OrgChatBodyProps) => {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "auto" });
  }, [history?.visitor_id]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-white border border-gray-200">
        <p className="text-gray-400 text-sm">Loading conversation…</p>
      </div>
    );
  }

  if (!history) {
    return (
      <div className="flex flex-1 items-center justify-center bg-gray-50 border border-gray-200">
        <p className="text-gray-400 text-sm">Select a visitor to view their chat history</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-white border border-gray-200">
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-gray-200 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700">
            {getTitle(history).charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{getTitle(history)}</p>
            <p className="text-xs text-gray-500">
              {history.session_count} session{history.session_count === 1 ? "" : "s"} ·{" "}
              {history.total_exchanges} exchange{history.total_exchanges === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {history.lead_captured && (
          <span className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700">
            <BiCheckCircle size={16} />
            Lead captured
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
        <div className="space-y-4">
          {history.messages.map((msg, index) => (
            <div
              key={`${msg.role}-${index}-${msg.timestamp ?? "na"}`}
              className={`flex ${msg.role === "assistant" ? "justify-end" : "justify-start"}`}
            >
              {msg.role !== "assistant" && (
                <div className="flex items-start gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-thunder-black text-sm font-semibold text-white">
                    V
                  </div>
                  <div>
                    <div className="max-w-md rounded-2xl rounded-tl-sm bg-thunder-black px-4 py-2 text-white">
                      {msg.content}
                    </div>
                    <span className="mt-1 block text-xs text-gray-400">
                      {formatTimestamp(msg.timestamp)}
                    </span>
                  </div>
                </div>
              )}
              {msg.role === "assistant" && (
                <div className="flex flex-row-reverse items-start gap-2">
                  <div className="flex flex-col items-end">
                    <div className="max-w-md rounded-2xl rounded-tr-sm bg-gray-200 px-4 py-2 text-gray-900">
                      {msg.content}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-xs text-gray-400">{formatTimestamp(msg.timestamp)}</span>
                      <span className="rounded px-1.5 py-0.5 bg-primary/10 text-primary-dark text-xs font-medium">
                        AI
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          {history.messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-400">
              <BiMessageDetail size={28} />
              <p className="text-sm">No messages in this history.</p>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>
    </div>
  );
};

export default OrgChatBody;
