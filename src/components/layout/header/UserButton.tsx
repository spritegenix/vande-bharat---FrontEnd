"use client";

// import { logout } from "@/app/(auth)/actions";
// import { useSession } from "@/app/(main)/SessionProvider";
import { cn } from "@/lib/utils";
// import { useQueryClient } from "@tanstack/react-query";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "./UserAvatar";
import { FaAngleDown } from "react-icons/fa6";
import Button from "@/components/elements/Button";
import { PiUserSwitch } from "react-icons/pi";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useClerk, useUser } from "@clerk/nextjs";
import { useUserStore } from "@/stores/userStore";
interface UserButtonProps {
  className?: string;
}

// import { useAuthAxios } from "@/queries/useAuthAxios";
import { getMyPages } from "@/queries/user/user.api";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import BecomeSellerModal from "@/components/profile/BecomeSellerModal";
import { ArrowLeft, BadgePlus, Check } from "lucide-react";
import { useAuthAxios } from "@/lib/axios";

export default function UserProfile({ className }: UserButtonProps) {
  const { user, setUser, activeProfile, setActiveProfile, resetActiveProfile } = useUserStore();
  const { signOut } = useClerk();
  // const { theme, setTheme } = useTheme();
  const [isProfileSwitchTab, setIsProfileSwitchTab] = useState(false);
  const [openSellerModal, setOpenSellerModal] = useState(false);
  const axios = useAuthAxios();
  const { data: pagesData } = useQuery({
    queryKey: ["myPages"],
    queryFn: async () => getMyPages(axios),
    enabled: !!user?._id,
  });

  useEffect(() => {
    // If active profile is a page, ensure it still exists in fetched pages
    if (activeProfile?.type === "page" && pagesData?.data) {
      const pageExists = pagesData.data.find((p: any) => p._id === activeProfile.id);
      if (!pageExists) {
        resetActiveProfile();
        toast.info("Active business page was removed. Switched to personal profile.");
      }
    }
  }, [pagesData, activeProfile, resetActiveProfile]);

  const activePages = pagesData?.data || [];

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    resetActiveProfile();
  };
  // const queryClient = useQueryClient();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "relative flex-none rounded-full focus:outline-none focus:ring-0",
              className,
            )}
          >
            <UserAvatar
              avatarUrl={
                activeProfile?.type === "page"
                  ? activePages.find((p: any) => p._id === activeProfile.id)?.avatar ||
                    activeProfile.avatar
                  : activeProfile?.avatar || user?.avatar
              }
              size={40}
            />
            {/* Badge for Page Mode */}
            {activeProfile?.type === "page" && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] text-white">
                B
              </span>
            )}
            <span className="absolute bottom-0 end-0 flex size-4 items-center justify-center rounded-full bg-primary p-0.5 text-white dark:bg-primary">
              <FaAngleDown />
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <AnimatePresence mode="wait" initial={false}>
            {isProfileSwitchTab ? (
              <motion.div
                key="profile-switch"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.2 }}
              >
                <DropdownMenuLabel className="flex items-center gap-2">
                  <button
                    onClick={() => setIsProfileSwitchTab(false)}
                    className="text-sm text-primary"
                  >
                    <ArrowLeft className="size-6 rounded-full p-0.5 hover:bg-zinc-200" />
                  </button>
                  Switch Profile
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {/* Personal Profile */}
                <DropdownMenuItem
                  onClick={() => {
                    resetActiveProfile();
                    setIsProfileSwitchTab(false);
                    toast.success(`Switched to Personal Profile`);
                  }}
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center">
                      <UserAvatar avatarUrl={user?.avatar} size={32} className="mr-2" />
                      <span>{user?.name} (Personal)</span>
                    </div>
                    {activeProfile?.type === "user" && <Check className="h-4 w-4 text-green-500" />}
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Pages */}
                <div className="max-h-60 overflow-y-auto">
                  {activePages.map((page: any) => (
                    <DropdownMenuItem
                      key={page._id}
                      onClick={() => {
                        setActiveProfile({
                          type: "page",
                          id: page._id,
                          name: page.name,
                          avatar: page.avatar,
                          slug: page.slug,
                        });
                        setIsProfileSwitchTab(false);
                        toast.success(`Switched to ${page.name}`);
                      }}
                    >
                      <div className="flex w-full items-center justify-between">
                        <div className="flex items-center">
                          {/* Fallback avatar logic needed or use common UserAvatar */}
                          <div className="mr-2 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-xs">
                            {page.avatar ? (
                              <img src={page.avatar} className="h-full w-full object-cover" />
                            ) : (
                              page.name[0]
                            )}
                          </div>
                          <span>{page.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="hover:bg-primary/10 h-6 px-2 text-xs text-gray-400 hover:text-primary"
                            onClick={(e: any) => {
                              e.stopPropagation(); // Prevent switching profile
                              window.location.href = `/business/${page._id}/dashboard`;
                            }}
                          >
                            Manage
                          </Button>
                          {activeProfile?.type === "page" && activeProfile.id === page._id && (
                            <Check className="h-4 w-4 text-green-500" />
                          )}
                        </div>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </div>

                <DropdownMenuItem asChild>
                  <Button
                    className="w-full justify-start"
                    leftIcon={<BadgePlus className="text-xl" />}
                    onClick={() => {
                      setTimeout(() => setOpenSellerModal(true), 100);
                    }}
                  >
                    Create new Business Page
                  </Button>
                </DropdownMenuItem>
              </motion.div>
            ) : (
              <motion.div
                key="default-menu"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween", duration: 0.2 }}
              >
                <DropdownMenuLabel className="m-3">
                  <div className="flex flex-col">
                    <span className="font-semibold">{activeProfile?.name || user?.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {activeProfile?.type === "page" ? "Business Page" : "Personal Account"}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuLabel className="flex justify-center">
                  <Button
                    leftIcon={<PiUserSwitch className="text-xl" />}
                    onClick={() => setIsProfileSwitchTab(true)}
                  >
                    Switch Profiles
                  </Button>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuSeparator />
                {/* <Link href={"/settings"}>
                <DropdownMenuItem>
                  <Settings className="mr-2 size-4" />
                  Settings
                </DropdownMenuItem>
              </Link> */}
                {/* <Link href={"/help"}>
                <DropdownMenuItem>
                  <BadgeHelp className="mr-2 size-4" />
                  Help & Support
                </DropdownMenuItem>
              </Link> */}
                {/* <Link href={"/feedback"}>
                <DropdownMenuItem>
                  <UserIcon className="mr-2 size-4" />
                  Feedback
                </DropdownMenuItem>
              </Link> */}
                {/* <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Monitor className="mr-2 size-4" />
                  Theme
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => setTheme("system")}>
                      <Monitor className="mr-2 size-4" />
                      System default
                      {theme === "system" && <Check className="ms-2 size-4" />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("light")}>
                      <Sun className="mr-2 size-4" />
                      Light
                      {theme === "light" && <Check className="ms-2 size-4" />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("dark")}>
                      <Moon className="mr-2 size-4" />
                      Dark
                      {theme === "dark" && <Check className="ms-2 size-4" />}
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub> */}
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                    SignOut
                    {/* <SignOutButton /> */}
                  </Button>
                  {/* <LogOutIcon className="mr-2 size-4" />
                Logout */}
                </DropdownMenuItem>
              </motion.div>
            )}
          </AnimatePresence>
        </DropdownMenuContent>
      </DropdownMenu>
      <BecomeSellerModal open={openSellerModal} onClose={() => setOpenSellerModal(false)} />
    </>
  );
}
