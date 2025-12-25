import { AxiosInstance } from "axios";

// Communities
export const fetchAdminCommunities = async (axios: AxiosInstance, query?: Record<string, any>) => {
  const res = await axios.get("/admin/communities", { params: query });
  return res.data;
};

export const deleteCommunity = async (axios: AxiosInstance, communityId: string) => {
  const res = await axios.delete(`/admin/communities/${communityId}`);
  return res.data;
};

// Users
export const fetchAdminUsers = async (axios: AxiosInstance, query?: Record<string, any>) => {
  const res = await axios.get("/admin/users", { params: query });
  return res.data;
};

export const toggleUserBlockStatus = async (axios: AxiosInstance, userId: string) => {
  const res = await axios.patch(`/admin/users/${userId}/block`);
  return res.data;
};

// Reports
export const fetchAdminReports = async (axios: AxiosInstance, query?: Record<string, any>) => {
  const res = await axios.get("/reports", { params: query });
  return res.data;
};

export const updateReportStatus = async (
  axios: AxiosInstance,
  { reportId, status }: { reportId: string; status: "RESOLVED" | "DISMISSED" | "PENDING" },
) => {
  const res = await axios.patch(`/reports/${reportId}/status`, { status });
  return res.data;
};

// Deleted Content & Restore
export const deletePost = async (axios: AxiosInstance, postId: string) => {
  const res = await axios.delete(`/admin/posts/${postId}`);
  return res.data;
};

export const restorePost = async (axios: AxiosInstance, postId: string) => {
  const res = await axios.patch(`/admin/posts/${postId}/restore`);
  return res.data;
};

export const restoreCommunity = async (axios: AxiosInstance, communityId: string) => {
  const res = await axios.patch(`/admin/communities/${communityId}/restore`);
  return res.data;
};

export const fetchDeletedPosts = async (axios: AxiosInstance, query?: Record<string, any>) => {
  const res = await axios.get("/admin/deleted/posts", { params: query });
  return res.data;
};

export const fetchDeletedCommunities = async (
  axios: AxiosInstance,
  query?: Record<string, any>,
) => {
  const res = await axios.get("/admin/deleted/communities", { params: query });
  return res.data;
};

export const fetchBannedUsers = async (axios: AxiosInstance, query?: Record<string, any>) => {
  const res = await axios.get("/admin/banned/users", { params: query });
  return res.data;
};

// Marketplace
export const deleteMarketplaceItem = async (axios: AxiosInstance, itemId: string) => {
  const res = await axios.delete(`/admin/marketplace/${itemId}`);
  return res.data;
};

export const restoreMarketplaceItem = async (axios: AxiosInstance, itemId: string) => {
  const res = await axios.patch(`/admin/marketplace/${itemId}/restore`);
  return res.data;
};

export const fetchDeletedMarketplaceItems = async (
  axios: AxiosInstance,
  query?: Record<string, any>,
) => {
  const res = await axios.get("/admin/deleted/marketplace", { params: query });
  return res.data;
};

// Comments
export const deleteComment = async (axios: AxiosInstance, commentId: string) => {
  const res = await axios.delete(`/admin/comments/${commentId}`);
  return res.data;
};

export const restoreComment = async (axios: AxiosInstance, commentId: string) => {
  const res = await axios.patch(`/admin/comments/${commentId}/restore`);
  return res.data;
};
