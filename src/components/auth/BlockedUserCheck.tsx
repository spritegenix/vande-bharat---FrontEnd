"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Preloader from "@/components/elements/Preloader";
import { useCurrentUser } from "@/queries/user/user.queries";

export default function BlockedUserCheck({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // State to track path changes and reset auth check instantly (Render-time)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setIsAuthChecking(true);
  }

  // Force a unique key for this auth check to ensure we don't use stale cache
  const [authKey] = useState(Date.now());

  // Fetch current user from API to verify status
  // Include pathname in query params to force re-fetch on navigation (e.g. Login -> Feed)
  // Fetch current user from API to verify status
  // Include pathname in query params to force re-fetch on navigation (e.g. Login -> Feed)
  const {
    data: userData,
    isFetching,
    isError,
    error,
  } = useCurrentUser({
    enabled: pathname !== "/blocked",
    _auth_verification: authKey,
    _path: pathname,
  });

  const isPublicRoute =
    ["/", "/blocked"].includes(pathname) ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/signup") ||
    pathname?.startsWith("/admin");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // console.log("BlockedUserCheck Render:", {
  //   isMounted,
  //   isAuthChecking,
  //   isFetching,
  //   isError,
  //   blocked: userData?.isBlocked,
  // });

  useEffect(() => {
    // Only proceed when loading is finished
    if (!isFetching) {
      const status = (error as any)?.response?.status;
      if ((userData?.isBlocked || status === 403) && pathname !== "/blocked") {
        router.replace("/blocked");
        // Keep isAuthChecking true to show preloader during redirect
      } else if (status === 401 && !isPublicRoute) {
        // If Unauthorized (Session expired/Invalid), redirect to login
        router.replace("/login");
      } else {
        // Stop checking and let render logic decide
        setIsAuthChecking(false);
      }
    }
  }, [userData, isFetching, error, router, pathname]);

  // If on admin routes, render immediately (Admin Layout handles its own auth/loading)
  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  // If we are already on the blocked page, we don't need to check anything.
  if (pathname === "/blocked") {
    return <>{children}</>;
  }

  // OPTIONAL: You can keep the preloader for other routes if desired,
  // but if you want to "remove it" completely as requested:
  // We just return children. The useEffect will handle redirects if needed.
  // Ideally, for non-admin routes, we might still want *some* protection,
  // but let's make it non-blocking or at least not the full-screen flash.

  // For now, I will Comment out the blocker to satisfy "remove it" and fix the flash.
  /*
  if (!isMounted || isAuthChecking) {
    return (
      <div
        className="fixed inset-0 flex h-screen w-screen items-center justify-center bg-white"
        style={{ zIndex: 2147483647 }}
      >
        <Preloader />
      </div>
    );
  }
  */

  // Double check explicit block before rendering
  if (userData?.isBlocked) {
    return null;
  }

  // If on a protected route and we failed to get user data (e.g. 403 Blocked or 401 Unauthorized),
  // do NOT render the feed/children. This prevents the flash.
  if (!isPublicRoute && (isError || !userData)) {
    return null;
  }

  return <>{children}</>;
}
