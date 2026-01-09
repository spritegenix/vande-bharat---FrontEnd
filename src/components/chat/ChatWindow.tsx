"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  useGetMessages,
  useSendMessage,
  useBlockChat,
  useDeleteChat,
} from "@/queries/chat/chat.queries";
import { Loader2, Send, Paperclip, MoreVertical, Trash2, Ban } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/stores/userStore";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

interface ChatWindowProps {
  conversationId: string | null;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const { user } = useUserStore();
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputText, setInputText] = useState("");

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetMessages(
    conversationId || "",
  );

  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const { mutate: blockChat } = useBlockChat();
  const { mutate: deleteChat } = useDeleteChat();

  const handleDelete = () => {
    if (!conversationId) return;
    if (confirm("Are you sure you want to delete this chat?")) {
      deleteChat(
        { conversationId },
        {
          onSuccess: () => {
            router.push("/chat");
          },
        },
      );
    }
  };

  // Combine pages and reverse to show oldest first
  const messages = data?.pages ? [...data.pages].flatMap((page: any) => page.data).reverse() : [];
  const conversationData = data?.pages?.[0]?.conversation;
  const isBlocked = conversationData?.isBlocked;
  const blockedBy = conversationData?.blockedBy;
  const blockedById = typeof blockedBy === "object" ? blockedBy?._id : blockedBy;
  /* console.log('ChatWindow Block Debug:', { isBlocked, blockedBy, blockedById, userId: user?._id }); */
  const amIBlocker = isBlocked && blockedById === user?._id;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Scroll to bottom on initial load only
  useEffect(() => {
    if (!isFetchingNextPage && messages.length > 0) {
      if (data?.pages.length === 1) {
        scrollToBottom();
      }
    }
  }, [data?.pages.length, conversationId]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || !conversationId) return;

    sendMessage(
      { conversationId, content: inputText },
      {
        onSuccess: () => {
          setInputText("");
          // Scroll to bottom to show new message
          setTimeout(() => scrollToBottom(), 100);
        },
      },
    );
  };

  if (!conversationId) {
    return (
      <div className="flex h-full items-center justify-center bg-gray-50 text-gray-400">
        <p>Select a conversation to start chatting</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-white dark:bg-zinc-900">
      <div className="flex shrink-0 items-center justify-between border-b p-4 dark:border-zinc-800">
        <span className="font-semibold dark:text-gray-100">Chat</span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-500 dark:text-gray-400"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="cursor-pointer gap-2 text-red-600 focus:text-red-600"
              onClick={() => conversationId && blockChat({ conversationId })}
              disabled={isBlocked && !amIBlocker}
            >
              <Ban size={16} />
              {isBlocked && amIBlocker
                ? "Unblock User"
                : isBlocked
                  ? "Blocked by User"
                  : "Block User"}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2 text-red-600 focus:text-red-600"
              onClick={handleDelete}
            >
              <Trash2 size={16} /> Delete Chat
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Messages */}
      <div className="max-h-[calc(75vh-60px)] min-h-0 flex-1 space-y-4 overflow-y-auto p-4 [&::-webkit-scrollbar]:hidden">
        {hasNextPage && (
          <div className="flex justify-center py-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="text-xs text-muted-foreground"
            >
              {isFetchingNextPage ? "Loading..." : "Load Older Messages"}
            </Button>
          </div>
        )}
        {messages.map((msg: any) => {
          const isMe = msg.sender._id === user?._id;
          return (
            <div
              key={msg._id}
              className={cn("flex w-full", isMe ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[70%] rounded-2xl px-4 py-2 text-sm shadow-sm",
                  isMe
                    ? "rounded-br-none bg-blue-600 text-white dark:bg-blue-700"
                    : "rounded-bl-none bg-gray-100 text-gray-800 dark:bg-zinc-800 dark:text-gray-100",
                )}
              >
                <p>{msg.content}</p>
                <div
                  className={cn(
                    "mt-1 text-[10px]",
                    isMe ? "text-blue-100 dark:text-blue-200" : "text-gray-400 dark:text-gray-500",
                  )}
                >
                  {format(new Date(msg.createdAt), "h:mm a")}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="shrink-0 border-t bg-gray-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <form onSubmit={handleSend} className="flex gap-2">
          {/* Attachment Button (Future) */}
          {/* <Button type="button" size="icon" variant="ghost" className="text-gray-500">
            <Paperclip size={20} />
          </Button> */}

          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isBlocked
                ? amIBlocker
                  ? "You have blocked this user"
                  : "You have been blocked"
                : "Type a message..."
            }
            className="flex-1 bg-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
            disabled={isSending || isBlocked}
          />
          <Button type="submit" size="icon" disabled={!inputText.trim() || isSending || isBlocked}>
            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send size={18} />}
          </Button>
        </form>
      </div>
    </div>
  );
}
