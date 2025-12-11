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
  { reportId, status }: { reportId: string; status: "RESOLVED" | "DISMISSED" },
) => {
  const res = await axios.patch(`/reports/${reportId}/status`, { status });
  return res.data;
};
