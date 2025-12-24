"use client";
import AdminLayout from "@/components/layout/AdminLayout";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

import Loading from "./loading";

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // 1. Allow access to Login page without checking
    if (pathname === "/admin/login") {
      return;
    }

    // 2. Check for Token (Background Check)
    const token = localStorage.getItem("admin_token");

    if (!token) {
      // No ticket? Get out!
      router.replace("/admin/login");
    }
  }, [pathname, router]);

  // If on login page, render without the Admin Dashboard Layout
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Optimistic Render: Always show the Admin Layout.
  // If the user is not authorized, the useEffect above will redirect them.
  return <AdminLayout>{children}</AdminLayout>;
}
