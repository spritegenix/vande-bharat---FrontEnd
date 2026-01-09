import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useAuthAxios } from "@/lib/axios";
import { getPagePosts, getPageBySlug } from "./page.api";

export const useGetPagePosts = (slug: string) => {
  const axios = useAuthAxios();
  return useInfiniteQuery({
    queryKey: ["page-posts", slug],
    queryFn: ({ pageParam = null }) => getPagePosts(axios, slug, pageParam),
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
    initialPageParam: null,
  });
};

export const useGetPageBySlug = (slug: string) => {
  const axios = useAuthAxios();
  return useQuery({
    queryKey: ["page", slug],
    queryFn: () => getPageBySlug(axios, slug),
    enabled: !!slug,
    retry: false,
  });
};
