"use client";
import Button from "@/components/elements/Button";
import { useClerk } from "@clerk/nextjs";
import Link from "next/link";

export default function BlockedPage() {
  const { signOut } = useClerk();
  // Removed auto-signout effect to prevent redirect loops.
  // The middleware and API interceptors will keep the user "trapped" here if they try to navigate away while blocked.

  const handleHomeClick = async () => {
    await signOut({ redirectUrl: "/" });
  };

  // const handleLoginClick = async () => {
  //   await signOut({ redirectUrl: "/login" });
  // };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4 text-center">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-4 text-2xl font-bold text-red-600">Access Restricted</h1>
        <p className="mb-6 text-gray-700">You are blocked by admin.</p>
        <p className="mb-6 text-sm text-gray-500">
          If you want to get it unblocked, mail to the below mail:
          <br />
          <a
            href="mailto:contact@vandebharatrising.com"
            className="font-medium text-blue-600 hover:underline"
          >
            contact@vandebharatrising.com
          </a>
        </p>
        <div className="flex flex-col gap-3">
          <Button
            onClick={handleHomeClick}
            className="hover:bg-secondary/90 w-full rounded-md bg-secondary px-4 py-2 text-white transition"
          >
            Go to Home
          </Button>
          {/* <button
            onClick={handleLoginClick}
            className="hover:bg-primary/90 w-full rounded-md bg-primary px-4 py-2 text-white transition"
          >
            Login
          </button> */}
        </div>
      </div>
    </div>
  );
}
