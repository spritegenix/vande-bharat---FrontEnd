import { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Flag,
  UsersRound,
  LogOut,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { AdminThemeToggle } from "../admin/AdminThemeToggle";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { motion } from "framer-motion";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Reports", href: "/admin/reports", icon: Flag },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Communities", href: "/admin/communities", icon: UsersRound },
  { name: "Marketplace Reports", href: "/admin/reports/marketplace", icon: ShieldAlert },
  { name: "Marketplace Category", href: "/admin/marketplace-category", icon: LayoutDashboard },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const router = useRouter();

  // Basic role check - in production use middleware/metadata
  if (isLoaded && user?.publicMetadata?.role !== "admin") {
    // Optional: Redirect or show unauthorized
    // For now we assume middleware handles protection or we just show layout
  }

  const handleSignOut = () => {
    try {
      localStorage.removeItem("admin_token");
      toast.success("Signed out successfully");
      router.push("/admin/login");
    } catch (error) {
      toast.error("Failed to sign out");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
        <div className="flex h-16 items-center justify-center border-b border-gray-200 dark:border-gray-800">
          <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-xl font-bold text-transparent">
            SuperAdmin
          </span>
        </div>

        <nav className="space-y-1 p-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`relative flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-orange-600 dark:text-orange-500"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-50"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-sidebar-bubble"
                    className="absolute inset-0 z-0 rounded-lg bg-orange-50 dark:bg-orange-500/10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <item.icon
                  className={`relative z-10 mr-3 h-5 w-5 ${isActive ? "text-orange-500" : "text-gray-400"}`}
                />
                <span className="relative z-10">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-gray-200 p-4 dark:border-gray-800">
          <AdminThemeToggle className="mb-2" />
          <button
            onClick={handleSignOut}
            className="flex w-full items-center rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 flex-1 p-8 dark:bg-gray-900">{children}</div>
    </div>
  );
}
