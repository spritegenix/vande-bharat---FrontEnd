"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useCurrentUser } from "@/queries/user/user.queries";
import { useUserStore } from "@/stores/userStore";

export default function BlockedUserCheck() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: userData, isLoading } = useCurrentUser({ enabled: true });
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!isLoading && userData) {
      if (userData.isBlocked) {
        // If blocked and not already on the blocked page, redirect
        if (pathname !== "/blocked") {
          // We use replace to prevent back navigation
          router.replace("/blocked");
        }
      } else {
        // If not blocked and on the blocked page (e.g. they got unblocked), redirect home?
        // Or just let them be. But typically we want them out of there.
        if (pathname === "/blocked") {
          router.replace("/");
        }
      }
    }

    if (!isLoading) {
      setIsChecking(false);
    }
  }, [userData, isLoading, pathname, router]);

  // We could return null or a loader, but since this is a background check component
  // we return null to not affect layout.
  return null;
}
