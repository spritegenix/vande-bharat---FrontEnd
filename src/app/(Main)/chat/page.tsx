"use client";

import React, { useState } from "react";
import { InboxList } from "@/components/chat/InboxList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { cn } from "@/lib/utils";
import { MessageCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";

export default function ChatPage() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("conversationId");
  const [selectedId, setSelectedId] = useState<string | null>(initialId);

  return (
    <div className="container mx-auto max-w-6xl p-4 !py-0 md:p-8">
      <div className="grid h-full w-full grid-cols-1 overflow-hidden rounded-2xl border bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900 md:grid-cols-[350px_1fr]">
        {/* Sidebar (Inbox) */}
        <div
          className={cn(
            "flex h-full flex-col border-r bg-white dark:border-zinc-800 dark:bg-zinc-900 md:flex",
            selectedId ? "hidden" : "flex",
          )}
        >
          <div className="flex shrink-0 items-center gap-2 border-b p-4 dark:border-zinc-800">
            <MessageCircle className="text-primary" />
            <h2 className="font-bold text-gray-800 dark:text-gray-100">Messages</h2>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            <InboxList
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id);
                // Optional: Update URL without reload
                window.history.pushState({}, "", `/chat?conversationId=${id}`);
              }}
            />
          </div>
        </div>

        {/* Main (Chat Window) */}
        <div
          className={cn(
            "flex h-full flex-col bg-gray-50 dark:bg-zinc-950 md:flex",
            !selectedId ? "hidden" : "flex",
          )}
        >
          {/* Mobile Header Back Button */}
          <div className="flex items-center gap-2 border-b bg-white p-2 px-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 md:hidden">
            <button
              onClick={() => {
                setSelectedId(null);
                window.history.pushState({}, "", `/chat`);
              }}
              className="mr-2 text-sm font-medium text-gray-600 dark:text-gray-300"
            >
              ← Back
            </button>
            <span className="font-semibold dark:text-gray-100">Chat</span>
          </div>

          <ChatWindow conversationId={selectedId} />
        </div>
      </div>
    </div>
  );
}
