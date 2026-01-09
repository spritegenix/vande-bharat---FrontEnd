"use client";

import React from "react";
import { useGetInbox } from "@/queries/chat/chat.queries";
import { Loader2, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface InboxListProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

import { useState } from "react";
import { useUserStore } from "@/stores/userStore";
import Link from "next/link";

export function InboxList({ selectedId, onSelect }: InboxListProps) {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetInbox();
  const { user } = useUserStore();
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const conversations = data?.pages ? data.pages.flatMap((page: any) => page.data) : [];

  const filteredConversations = conversations.filter((conv: any) => {
    if (filter === "all") return true;
    const unreadCount = conv.unreadCounts?.[user?._id || ""] || 0;
    return unreadCount > 0;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="animate-spin text-gray-400" />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>No conversations yet.</p>
        <p className="text-sm">Start chatting from a product page!</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Filters */}
      <div className="flex shrink-0 space-x-2 border-b px-4 py-2 dark:border-zinc-800">
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
            filter === "all"
              ? "bg-black text-white dark:bg-zinc-200 dark:text-zinc-900"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700",
          )}
        >
          All
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
            filter === "unread"
              ? "bg-black text-white dark:bg-zinc-200 dark:text-zinc-900"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700",
          )}
        >
          Unread
        </button>
      </div>

      <div className="max-h-[calc(75vh-60px)] min-h-0 flex-1 space-y-1 overflow-y-auto p-1 [&::-webkit-scrollbar]:hidden">
        {filteredConversations.length === 0 && (
          <div className="p-8 text-center text-sm text-gray-500">
            {filter === "all" ? "No conversations yet." : "No unread messages."}
          </div>
        )}
        {filteredConversations.map((conv: any) => {
          const isBusinessChat = !!conv.relatedPage;
          // Logic to display other participant correctly
          const otherParticipant = conv.participants.find((p: any) => p._id !== user?._id);

          // Fallback for full name construction
          // Fallback for full name construction
          const fullName =
            `${otherParticipant?.firstName || ""} ${otherParticipant?.lastName || ""}`.trim();
          const otherName =
            fullName || otherParticipant?.name || otherParticipant?.username || "User";

          const displayName = isBusinessChat ? conv.relatedPage.name : otherName;

          const displayAvatar = isBusinessChat ? conv.relatedPage.avatar : otherParticipant?.avatar;

          const profileUrl = isBusinessChat
            ? `/pages/${conv.relatedPage?.slug || ""}`
            : `/profile/${otherParticipant?.slug || otherParticipant?.username || otherParticipant?._id}`;

          const lastMsg = conv.lastMessage || "Started a chat";
          const time = conv.lastMessageAt
            ? formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: true })
            : "";

          const unreadCount = conv.unreadCounts?.[user?._id || ""] || 0;
          const isUnread = unreadCount > 0;

          return (
            <div
              key={conv._id}
              onClick={() => onSelect(conv._id)}
              className={cn(
                "mx-2 flex cursor-pointer items-start gap-3 rounded-lg p-4 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800",
                selectedId === conv._id &&
                  "bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30",
                isUnread && "bg-blue-50/50 dark:bg-blue-900/10",
              )}
            >
              <Link
                href={profileUrl}
                onClick={(e) => e.stopPropagation()}
                className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-200 hover:opacity-80 dark:bg-zinc-700"
              >
                {displayAvatar ? (
                  <img src={displayAvatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-400 dark:text-gray-500">
                    <User size={20} />
                  </div>
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between">
                  <Link
                    href={profileUrl}
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      "truncate hover:underline",
                      isUnread
                        ? "font-bold text-gray-900 dark:text-gray-100"
                        : "font-semibold text-gray-900 dark:text-gray-100",
                    )}
                  >
                    {displayName}
                  </Link>
                  <span
                    className={cn(
                      "shrink-0 text-xs",
                      isUnread
                        ? "font-medium text-blue-600 dark:text-blue-400"
                        : "text-gray-400 dark:text-gray-500",
                    )}
                  >
                    {time}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p
                    className={cn(
                      "flex-1 truncate text-sm",
                      isUnread
                        ? "font-medium text-gray-900 dark:text-gray-200"
                        : "text-gray-500 dark:text-gray-400",
                    )}
                  >
                    {lastMsg}
                  </p>
                  {isUnread && (
                    <div className="ml-2 h-2.5 w-2.5 rounded-full bg-blue-600 dark:bg-blue-500" />
                  )}
                </div>
                {conv.relatedMarketplaceItem && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                    About: {conv.relatedMarketplaceItem.title}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        {hasNextPage && (
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="w-full py-3 text-xs text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-zinc-800"
          >
            {isFetchingNextPage ? "Loading..." : "Load Older Chats"}
          </button>
        )}
      </div>
    </div>
  );
}
