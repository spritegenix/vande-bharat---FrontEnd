import { useQuery } from "@tanstack/react-query";
import { useAdminAxios } from "@/lib/axios";
import { fetchAdminCommunities, fetchAdminReports, fetchAdminUsers } from "./admin.api";

export const useAdminCommunities = (page: number = 1, search: string = "", limit: number = 10) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-communities", page, search],
    queryFn: () => fetchAdminCommunities(axios, { page, limit, search }),
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
};

export const useAdminUsers = (page: number = 1, search: string = "", limit: number = 10) => {
  const axios = useAdminAxios();
  return useQuery({
    queryKey: ["admin-users", page, search],
    queryFn: () => fetchAdminUsers(axios, { page, limit, search }),
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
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
