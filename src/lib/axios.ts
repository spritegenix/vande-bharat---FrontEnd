// src/lib/authAxios.ts
import axios from "axios";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";

import { useRouter } from "next/navigation";

export const useAuthAxios = () => {
  const { getToken } = useAuth();
  const router = useRouter();

  const instance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, ""),
    withCredentials: true,
  });

  instance.interceptors.request.use(
    async (config) => {
      if ((config as any)._skipAuth) return config;
      const token = await getToken({ template: "default" });

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error),
  );

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 429) {
        toast.error("Too many requests. Please try again later.");
      }
      if (error.response && error.response.status === 403 && error.response.data?.isBlocked) {
        router.push("/blocked");
      }
      return Promise.reject(error);
    },
  );

  return instance;
};
// for s3
export const plainAxios = axios.create({
  withCredentials: false,
});

export const useAdminAxios = () => {
  const instance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, ""),
    withCredentials: true,
  });

  instance.interceptors.request.use(
    (config) => {
      // Admin token is stored in localStorage by AdminLoginPage
      const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Optional: Redirect to admin login if token expired
        if (typeof window !== "undefined") {
          localStorage.removeItem("admin_token");
          window.location.href = "/admin/login";
        }
      }
      return Promise.reject(error);
    },
  );

  return instance;
};
