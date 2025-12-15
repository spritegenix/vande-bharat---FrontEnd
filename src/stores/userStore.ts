import { create } from "zustand";
import { persist } from "zustand/middleware";
export interface UserInfo {
  _id: string;
  slug: string;
  name: string;
  avatar: string;
  email?: string;
  bio?: string;
  education?: string;
  jobTitle?: string;
  organization?: string;
  interest?: string[];
  achievements?: string[];
  isAadhaarVerified?: boolean;
  isBlocked?: boolean;
  city?: string;
  state?: string;
  country?: string;
}
interface UserState {
  user: UserInfo | null;
  setUser: (data: any) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (data) => set({ user: data }),
    }),
    {
      name: "user-storage",
      storage: {
        getItem: (name) => {
          const item = localStorage.getItem(name);
          return item ? JSON.parse(item) : null;
        },
        setItem: (name, value) => {
          localStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name) => {
          localStorage.removeItem(name);
        },
      },
    },
  ),
);
