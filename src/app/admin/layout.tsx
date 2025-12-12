"use client";
import AdminLayout from "@/components/layout/AdminLayout";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    // 1. Allow access to Login page without checking
    if (pathname === "/admin/login") {
      setAuthorized(true);
      return;
    }

    // 2. Check for Token
    const token = localStorage.getItem("admin_token");

    if (!token) {
      // No ticket? Get out!
      router.replace("/admin/login");
    } else {
      // Has ticket? Come in! (We assume it's valid for UI, API will check validity)
      setAuthorized(true);
    }
  }, [pathname, router]);

  // Show nothing while checking (or a spinner)
  if (!authorized) {
    return null;
  }

  // If on login page, render without the Admin Dashboard Layout (Sidebar, etc.)
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Otherwise, wrap in standard Admin Layout
  return <AdminLayout>{children}</AdminLayout>;
}
