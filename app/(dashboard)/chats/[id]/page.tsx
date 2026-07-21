import { getDummySessionById } from "@/lib/dummyChatSessions";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BiArrowBack, BiMessageDetail, BiTimeFive, BiUser } from "react-icons/bi";

export default async function ChatDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = getDummySessionById(id);

  if (!session) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded border border-gray-200 bg-white p-6">
        <Link
          href="/chats"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-4"
        >
          <BiArrowBack size={16} />
          Back to Chats
        </Link>

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-50 text-lg font-bold text-blue-600">
              {session.visitor.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{session.visitor}</h1>
              <p className="text-sm text-gray-500">Updated {session.updatedAt}</p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              session.status === "active"
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {session.status === "active" ? "Active" : "Resolved"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transcript */}
        <div className="lg:col-span-2 rounded border border-gray-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
            Conversation
          </h2>
          <div className="flex flex-col gap-3">
            {session.transcript.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.sender === "visitor" ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    msg.sender === "visitor"
                      ? "bg-gray-100 text-gray-900"
                      : "bg-thunder-black text-white"
                  }`}
                >
                  <p>{msg.text}</p>
                  <p
                    className={`mt-1 text-[11px] ${
                      msg.sender === "visitor" ? "text-gray-400" : "text-gray-300"
                    }`}
                  >
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Session info */}
        <div className="rounded border border-gray-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
            Session Info
          </h2>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                <BiUser size={16} />
              </span>
              <div>
                <p className="text-xs text-gray-500">Visitor</p>
                <p className="font-medium text-gray-900">{session.visitor}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                <BiMessageDetail size={16} />
              </span>
              <div>
                <p className="text-xs text-gray-500">Messages</p>
                <p className="font-medium text-gray-900">{session.messages}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                <BiTimeFive size={16} />
              </span>
              <div>
                <p className="text-xs text-gray-500">Last Updated</p>
                <p className="font-medium text-gray-900">{session.updatedAt}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
