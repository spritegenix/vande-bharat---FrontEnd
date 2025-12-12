import { useQuery } from "@tanstack/react-query";
import { useAdminAxios } from "@/lib/axios";
import {
  fetchAdminCommunities,
  fetchAdminReports,
  fetchAdminUsers,
  fetchBannedUsers,
  fetchDeletedCommunities,
  fetchDeletedPosts,
  fetchDeletedMarketplaceItems,
} from "./admin.api";

export const useAdminCommunities = (page: number = 1, search: string = "", limit: number = 10) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-communities", page, search],
    queryFn: () => fetchAdminCommunities(axios, { page, limit, search }),
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
};

export const useAdminUsers = (
  page: number = 1,
  search: string = "",
  limit: number = 10,
  options?: { enabled?: boolean },
) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-users", page, search],
    queryFn: () => fetchAdminUsers(axios, { page, limit, search }),
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    enabled: options?.enabled,
  });
};

export const useAdminReports = (filterType: string = "All", status: string = "PENDING") => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-reports", filterType, status],
    queryFn: () => {
      const query: Record<string, any> = { status };
      if (filterType !== "All") {
        query.targetType = filterType;
      }
      return fetchAdminReports(axios, query);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
};

export const useAdminDeletedPosts = (page: number = 1, limit: number = 10) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-deleted-posts", page],
    queryFn: () => fetchDeletedPosts(axios, { page, limit }),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};

export const useAdminDeletedCommunities = (page: number = 1, limit: number = 10) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-deleted-communities", page],
    queryFn: () => fetchDeletedCommunities(axios, { page, limit }),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};

export const useAdminBannedUsers = (
  page: number = 1,
  limit: number = 10,
  options?: { enabled?: boolean },
) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-banned-users", page],
    queryFn: () => fetchBannedUsers(axios, { page, limit }),
    staleTime: 1000 * 60 * 5,
    retry: 1,
    enabled: options?.enabled,
  });
};

export const useAdminDeletedMarketplaceItems = (page: number = 1, limit: number = 10) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-deleted-marketplace", page],
    queryFn: () => fetchDeletedMarketplaceItems(axios, { page, limit }),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};
