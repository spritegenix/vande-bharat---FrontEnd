import { AxiosInstance } from "axios";

export const updatePage = async (axios: AxiosInstance, slug: string, data: any) => {
  const response = await axios.patch(`/pages/${slug}`, data);
  return response.data;
};

export const getPagePosts = async (
  axios: AxiosInstance,
  slug: string,
  pageParam: string | null,
) => {
  const response = await axios.get(`/pages/${slug}/posts`, {
    params: {
      cursor: pageParam,
      limit: 10,
    },
  });
  return response.data;
};

export const getPageBySlug = async (axios: AxiosInstance, slug: string) => {
  const response = await axios.get(`/pages/${slug}`);
  return response.data.data;
};

export const toggleFollowPage = async (axios: AxiosInstance, slug: string) => {
  const response = await axios.post(`/pages/${slug}/follow`);
  return response.data;
};

export const deletePage = async (axios: AxiosInstance, slug: string) => {
  const response = await axios.delete(`/pages/${slug}`);
  return response.data;
};
