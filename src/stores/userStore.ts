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
  mobileNumber?: string;
  role?: string;
}
export interface PageInfo {
  _id: string;
  name: string;
  slug: string;
  avatar?: string;
}

export interface ActiveProfile {
  type: "user" | "page";
  id: string;
  name: string;
  avatar?: string;
  slug: string;
}

interface UserState {
  user: UserInfo | null;
  pages: PageInfo[];
  activeProfile: ActiveProfile | null;

  setUser: (data: UserInfo | null) => void;
  setPages: (pages: PageInfo[]) => void;
  setActiveProfile: (profile: ActiveProfile) => void;
  resetActiveProfile: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      pages: [],
      activeProfile: null,

      setUser: (data) =>
        set((state) => ({
          user: data,
          // If data (user) is provided, preserve existing activeProfile or default to user.
          // If data is null (logout), clear activeProfile.
          activeProfile: data
            ? state.activeProfile || {
                type: "user",
                id: data._id,
                name: data.name,
                avatar: data.avatar,
                slug: data.slug,
              }
            : null,
        })),

      setPages: (data) => set({ pages: data }),

      setActiveProfile: (profile) => set({ activeProfile: profile }),

      resetActiveProfile: () => {
        const { user } = get();
        if (user) {
          set({
            activeProfile: {
              type: "user",
              id: user._id,
              name: user.name,
              avatar: user.avatar,
              slug: user.slug,
            },
          });
        }
      },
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
