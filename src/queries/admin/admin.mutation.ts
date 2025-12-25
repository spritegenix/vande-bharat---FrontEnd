import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminAxios } from "@/lib/axios";
import {
  deleteCommunity,
  deletePost,
  restoreCommunity,
  restorePost,
  toggleUserBlockStatus,
  updateReportStatus,
  deleteMarketplaceItem,
  restoreMarketplaceItem,
  deleteComment,
  restoreComment,
} from "./admin.api";
import { toast } from "sonner";

export const useDeleteCommunityMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (communityId: string) => deleteCommunity(axios, communityId),
    onSuccess: () => {
      toast.success("Community deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-communities"] });
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Delete failed");
    },
  });
};

export const useToggleUserBlockMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => toggleUserBlockStatus(axios, userId),
    onSuccess: (data) => {
      toast.success("User status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      onSuccessCallback?.();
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
    mutationFn: (variables: { reportId: string; status: "RESOLVED" | "DISMISSED" | "PENDING" }) =>
      updateReportStatus(axios, variables),
    onSuccess: (data, variables) => {
      toast.success(`Report ${variables.status.toLowerCase()}`);
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] }); // Added for future if dashboard converts to RQ
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update report");
    },
  });
};

export const useDeletePostMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => deletePost(axios, postId),
    onSuccess: () => {
      toast.success("Post deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Delete failed");
    },
  });
};

export const useRestorePostMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => restorePost(axios, postId),
    onSuccess: () => {
      toast.success("Post restored");
      queryClient.invalidateQueries({ queryKey: ["admin-deleted-posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] }); // Invalidate reports on restore
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Restore failed");
    },
  });
};

export const useRestoreCommunityMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (communityId: string) => restoreCommunity(axios, communityId),
    onSuccess: () => {
      toast.success("Community restored");
      queryClient.invalidateQueries({ queryKey: ["admin-deleted-communities"] });
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] }); // Invalidate reports on restore
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Restore failed");
    },
  });
};

export const useDeleteMarketplaceItemMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => deleteMarketplaceItem(axios, itemId),
    onSuccess: () => {
      toast.success("Item deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Delete failed");
    },
  });
};

export const useRestoreMarketplaceItemMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => restoreMarketplaceItem(axios, itemId),
    onSuccess: () => {
      toast.success("Item restored");
      queryClient.invalidateQueries({ queryKey: ["admin-deleted-marketplace"] });
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Restore failed");
    },
  });
};

export const useDeleteCommentMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(axios, commentId),
    onSuccess: () => {
      toast.success("Comment deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Delete failed");
    },
  });
};

export const useRestoreCommentMutation = (onSuccessCallback?: () => void) => {
  const axios = useAdminAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => restoreComment(axios, commentId),
    onSuccess: () => {
      toast.success("Comment restored");
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      onSuccessCallback?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Restore failed");
    },
  });
};
