"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useUnreadChatCount } from "@/queries/chat/chat.queries";
import { useUserStore } from "@/stores/userStore";

export default function ChatLink() {
  const user = useUserStore((state) => state.user);
  const unreadCount = useUnreadChatCount(user?._id);

  return (
    <Link href="/chat" className="relative text-gray-700 dark:text-gray-200">
      <MessageCircle />
      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </Link>
  );
}
