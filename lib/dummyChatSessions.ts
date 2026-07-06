export interface DummyChatMessage {
  sender: "visitor" | "bot";
  text: string;
  time: string;
}

export interface DummyChatSession {
  id: string;
  visitor: string;
  lastMessage: string;
  status: "active" | "resolved";
  messages: number;
  updatedAt: string;
  transcript: DummyChatMessage[];
}

// Static placeholder data — no backend call. The admin panel has no endpoint
// to read another company's chat history yet (the backend's /chat/{company_id}/history
// route only accepts that company's own dashboard token), so this stands in
// until that's wired up.
export const DUMMY_SESSIONS: DummyChatSession[] = [
  {
    id: "1",
    visitor: "John Doe",
    lastMessage: "Can you tell me more about your pricing plans?",
    status: "active",
    messages: 12,
    updatedAt: "2 minutes ago",
    transcript: [
      { sender: "visitor", text: "Hi, I'm looking into your product.", time: "10:01 AM" },
      { sender: "bot", text: "Happy to help! What would you like to know?", time: "10:01 AM" },
      { sender: "visitor", text: "Can you tell me more about your pricing plans?", time: "10:02 AM" },
      { sender: "bot", text: "Sure — we have Starter, Pro, and Enterprise tiers. Want a breakdown?", time: "10:02 AM" },
    ],
  },
  {
    id: "2",
    visitor: "Sarah Williams",
    lastMessage: "Thanks, that answered my question!",
    status: "resolved",
    messages: 6,
    updatedAt: "1 hour ago",
    transcript: [
      { sender: "visitor", text: "Does the widget support multiple languages?", time: "9:10 AM" },
      { sender: "bot", text: "Yes, it auto-detects the visitor's browser language.", time: "9:10 AM" },
      { sender: "visitor", text: "Thanks, that answered my question!", time: "9:11 AM" },
    ],
  },
  {
    id: "3",
    visitor: "Anonymous Visitor",
    lastMessage: "Do you offer a free trial?",
    status: "active",
    messages: 3,
    updatedAt: "3 hours ago",
    transcript: [
      { sender: "visitor", text: "Do you offer a free trial?", time: "7:45 AM" },
      { sender: "bot", text: "Yes! 14 days, no credit card required.", time: "7:45 AM" },
    ],
  },
  {
    id: "4",
    visitor: "Mike Johnson",
    lastMessage: "How do I integrate the widget on my site?",
    status: "resolved",
    messages: 9,
    updatedAt: "Yesterday",
    transcript: [
      { sender: "visitor", text: "How do I integrate the widget on my site?", time: "Yesterday, 4:20 PM" },
      { sender: "bot", text: "Just paste one script tag before </body>. Want the snippet?", time: "Yesterday, 4:21 PM" },
      { sender: "visitor", text: "Yes please.", time: "Yesterday, 4:21 PM" },
    ],
  },
  {
    id: "5",
    visitor: "Anonymous Visitor",
    lastMessage: "What languages does the chatbot support?",
    status: "resolved",
    messages: 4,
    updatedAt: "2 days ago",
    transcript: [
      { sender: "visitor", text: "What languages does the chatbot support?", time: "2 days ago" },
      { sender: "bot", text: "English, Spanish, French, and German today, with more on the way.", time: "2 days ago" },
    ],
  },
];

export function getDummySessionById(id: string): DummyChatSession | undefined {
  return DUMMY_SESSIONS.find((s) => s.id === id);
}
