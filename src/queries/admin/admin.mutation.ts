import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminAxios } from "@/lib/axios";
import { deleteCommunity, toggleUserBlockStatus, updateReportStatus } from "./admin.api";
import { toast } from "sonner";

export const useDeleteCommunityMutation = () => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (communityId: string) => deleteCommunity(axios, communityId),
    onSuccess: () => {
      toast.success("Community deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-communities"] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Delete failed");
    },
  });
};

export const useToggleUserBlockMutation = () => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => toggleUserBlockStatus(axios, userId),
    onSuccess: (data) => {
      toast.success("User status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update user status");
    },
  });
};

export const useUpdateReportStatusMutation = () => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: { reportId: string; status: "RESOLVED" | "DISMISSED" }) =>
      updateReportStatus(axios, variables),
    onSuccess: (data, variables) => {
      toast.success(`Report ${variables.status.toLowerCase()}`);
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update report");
    },
  });
};
