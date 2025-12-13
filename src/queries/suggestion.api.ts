import { AxiosInstance } from "axios";

export const fetchTrendingTags = async (axios: AxiosInstance) => {
  const { data } = await axios.get("/suggestions/tags");
  return data;
};

export const fetchSuggestedPeople = async (axios: AxiosInstance) => {
  const { data } = await axios.get("/suggestions/people");
  return data;
};

export const fetchSuggestedCommunities = async (axios: AxiosInstance) => {
  const { data } = await axios.get("/suggestions/communities");
  return data;
};
