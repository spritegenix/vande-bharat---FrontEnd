import { useQuery } from "@tanstack/react-query";
import { useAuthAxios } from "@/lib/axios";
import {
  fetchSuggestedCommunities,
  fetchSuggestedPeople,
  fetchTrendingTags,
} from "./suggestion.api";

export const useTrendingTags = () => {
  const axios = useAuthAxios();
  return useQuery({
    queryKey: ["trending-tags"],
    queryFn: () => fetchTrendingTags(axios),
    staleTime: 1000 * 60 * 5, // 5 mins
    refetchOnWindowFocus: false,
  });
};

export const useSuggestedPeople = () => {
  const axios = useAuthAxios();
  return useQuery({
    queryKey: ["suggested-people"],
    queryFn: () => fetchSuggestedPeople(axios),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

export const useSuggestedCommunities = () => {
  const axios = useAuthAxios();
  return useQuery({
    queryKey: ["suggested-communities"],
    queryFn: () => fetchSuggestedCommunities(axios),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};
