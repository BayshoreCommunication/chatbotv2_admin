"use client";

import { useState } from "react";
import {
  BiCheckCircle,
  BiMessageDetail,
  BiSearch,
  BiTimeFive,
  BiUser,
} from "react-icons/bi";

interface DummySession {
  id: string;
  visitor: string;
  lastMessage: string;
  status: "active" | "resolved";
  messages: number;
  updatedAt: string;
}

// Static placeholder data — no backend call. Swap this out once a real
// conversation-history endpoint exists.
const DUMMY_SESSIONS: DummySession[] = [
  {
    id: "1",
    visitor: "John Doe",
    lastMessage: "Can you tell me more about your pricing plans?",
    status: "active",
    messages: 12,
    updatedAt: "2 minutes ago",
  },
  {
    id: "2",
    visitor: "Sarah Williams",
    lastMessage: "Thanks, that answered my question!",
    status: "resolved",
    messages: 6,
    updatedAt: "1 hour ago",
  },
  {
    id: "3",
    visitor: "Anonymous Visitor",
    lastMessage: "Do you offer a free trial?",
    status: "active",
    messages: 3,
    updatedAt: "3 hours ago",
  },
  {
    id: "4",
    visitor: "Mike Johnson",
    lastMessage: "How do I integrate the widget on my site?",
    status: "resolved",
    messages: 9,
    updatedAt: "Yesterday",
  },
  {
    id: "5",
    visitor: "Anonymous Visitor",
    lastMessage: "What languages does the chatbot support?",
    status: "resolved",
    messages: 4,
    updatedAt: "2 days ago",
  },
];

const ChatHistoryView = () => {
  const [query, setQuery] = useState("");

  const sessions = DUMMY_SESSIONS.filter(
    (s) =>
      s.visitor.toLowerCase().includes(query.toLowerCase()) ||
      s.lastMessage.toLowerCase().includes(query.toLowerCase()),
  );

  const stats = [
    {
      title: "Total Chats",
      value: DUMMY_SESSIONS.length,
      icon: <BiMessageDetail size={20} />,
      color: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Active Now",
      value: DUMMY_SESSIONS.filter((s) => s.status === "active").length,
      icon: <BiTimeFive size={20} />,
      color: "bg-orange-50",
      iconColor: "text-orange-600",
    },
    {
      title: "Resolved",
      value: DUMMY_SESSIONS.filter((s) => s.status === "resolved").length,
      icon: <BiCheckCircle size={20} />,
      color: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Unique Visitors",
      value: new Set(DUMMY_SESSIONS.map((s) => s.visitor)).size,
      icon: <BiUser size={20} />,
      color: "bg-purple-50",
      iconColor: "text-purple-600",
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
              Conversations between visitors and your AI chatbot
            </p>
          </div>
          <div className="relative">
            <BiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-64 rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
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
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Sessions Table */}
      <div className="rounded border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Visitor
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Last Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Messages
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sessions.map((session) => (
                <tr key={session.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {session.visitor}
                    </div>
                  </td>
                  <td className="px-6 py-4 max-w-xs">
                    <div className="text-sm text-gray-700 truncate">
                      {session.lastMessage}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        session.status === "active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {session.status === "active" ? "Active" : "Resolved"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {session.messages}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {session.updatedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sessions.length === 0 && (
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
      </div>
    </div>
  );
};

export default ChatHistoryView;
