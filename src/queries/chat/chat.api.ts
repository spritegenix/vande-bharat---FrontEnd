import { AxiosInstance } from "axios";

export const startConversation = async (
  axios: AxiosInstance,
  { itemId, recipientId }: { itemId?: string; recipientId?: string },
) => {
  const response = await axios.post("/chat/start", { itemId, recipientId });
  return response.data;
};

export const getInbox = async (axios: AxiosInstance, page = 1) => {
  const response = await axios.get("/chat/inbox", { params: { page } });
  return response.data;
};

export const getMessages = async (axios: AxiosInstance, conversationId: string, page = 1) => {
  const response = await axios.get(`/chat/${conversationId}/messages`, { params: { page } });
  return response.data;
};

export const sendMessage = async (
  axios: AxiosInstance,
  conversationId: string,
  content?: string,
  attachments?: string[],
) => {
  const response = await axios.post(`/chat/${conversationId}/messages`, {
    content,
    attachments,
  });
  return response.data;
};

export const toggleBlock = async (axios: AxiosInstance, conversationId: string) => {
  const response = await axios.post(`/chat/${conversationId}/block`);
  return response.data;
};

export const deleteChat = async (axios: AxiosInstance, conversationId: string) => {
  const response = await axios.delete(`/chat/${conversationId}`);
  return response.data;
};
