import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { useAuthAxios } from "@/lib/axios";
import {
  getInbox,
  getMessages,
  sendMessage,
  startConversation,
  toggleBlock,
  deleteChat,
} from "./chat.api";

export const useDeleteChat = () => {
  const axios = useAuthAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ conversationId }: { conversationId: string }) =>
      deleteChat(axios, conversationId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["chat", "inbox"] });
    },
  });
};

export const useStartChat = () => {
  const axios = useAuthAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, recipientId }: { itemId?: string; recipientId?: string }) =>
      startConversation(axios, { itemId, recipientId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat", "inbox"] });
    },
  });
};

export const useGetInbox = () => {
  const axios = useAuthAxios();
  return useInfiniteQuery({
    queryKey: ["chat", "inbox"],
    queryFn: ({ pageParam = 1 }) => getInbox(axios, pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any, allPages) => {
      if (lastPage.data.length < 20) return undefined;
      return allPages.length + 1;
    },
    refetchInterval: 5000,
  });
};

export const useGetMessages = (conversationId: string) => {
  const axios = useAuthAxios();
  return useInfiniteQuery({
    queryKey: ["chat", "messages", conversationId],
    queryFn: ({ pageParam = 1 }) => getMessages(axios, conversationId, pageParam as number),
    initialPageParam: 1,
    enabled: !!conversationId,
    getNextPageParam: (lastPage: any, allPages) => {
      if (lastPage.data.length < 50) return undefined;
      return allPages.length + 1;
    },
    refetchInterval: 3000,
  });
};

export const useSendMessage = () => {
  const axios = useAuthAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      conversationId,
      content,
      attachments,
    }: {
      conversationId: string;
      content?: string;
      attachments?: string[];
    }) => sendMessage(axios, conversationId, content, attachments),
    onSuccess: async (data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["chat", "messages", variables.conversationId],
      });
      await queryClient.invalidateQueries({ queryKey: ["chat", "inbox"] });
    },
  });
};

export const useBlockChat = () => {
  const axios = useAuthAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ conversationId }: { conversationId: string }) =>
      toggleBlock(axios, conversationId),
    onSuccess: async (data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["chat", "inbox"] });
      await queryClient.invalidateQueries({
        queryKey: ["chat", "messages", variables.conversationId],
      });
    },
  });
};

export const useUnreadChatCount = (userId?: string) => {
  const { data } = useGetInbox();
  if (!data?.pages || !userId) return 0;

  return data.pages
    .flatMap((page: any) => page.data)
    .reduce((acc: number, conv: any) => {
      const count = conv.unreadCounts?.[userId] || 0;
      return acc + count;
    }, 0);
};
