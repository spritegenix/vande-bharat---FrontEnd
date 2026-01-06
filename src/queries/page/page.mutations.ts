import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthAxios } from "@/lib/axios";
import { updatePage, toggleFollowPage } from "./page.api";
import { toast } from "sonner";

export const useUpdatePage = () => {
  const axios = useAuthAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, data }: { slug: string; data: any }) => updatePage(axios, slug, data),
    onSuccess: (data, variables) => {
      toast.success("Page updated successfully");
      queryClient.invalidateQueries({ queryKey: ["myPages"] });
      queryClient.invalidateQueries({ queryKey: ["page", variables.slug] });
    },
    onError: (error: any) => {
      console.error("Update page error:", error);
      toast.error(error?.response?.data?.message || "Failed to update page");
    },
  });
};

export const useToggleFollowPage = () => {
  const axios = useAuthAxios();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slug: string) => toggleFollowPage(axios, slug),
    onSuccess: (data, slug) => {
      // Invalidate page query to refresh follower count/status
      queryClient.invalidateQueries({ queryKey: ["page", slug] });
      // Also invalidate my-followed-pages if exists
    },
    onError: (error: any) => {
      console.error(error);
      toast.error("Failed to update follow status");
    },
  });
};
