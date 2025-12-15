"use client";

import { useClerk } from "@clerk/nextjs";
import { useEffect } from "react";

export default function BlockedPage() {
  const { signOut } = useClerk();

  useEffect(() => {
    // Force sign out when landing on this page
    // We add a small timeout to ensure the user sees the page,
    // but typically for security we might want immediate signout.
    // However, the requirement is "he should just get that page".
    // If we sign out immediately, he might be redirected to home by clerk middleware?
    // Let's sign out but stay on this page if possible?
    // Actually, if we sign out, the user is no longer "blocked" in the sense of the app context, they are just a guest.
    // But the requirement says "he should be loged out he should just get that page".

    const performSignOut = async () => {
      await signOut({ redirectUrl: "/blocked" });
    };
    performSignOut();
  }, [signOut]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4 text-center">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-4 text-2xl font-bold text-red-600">Access Restricted</h1>
        <p className="mb-6 text-gray-700">You are blocked by admin.</p>
        <p className="text-sm text-gray-500">
          If you want to get it unblocked, mail to the below mail:
          <br />
          <a
            href="mailto:contact@vandebharatrising.com"
            className="font-medium text-blue-600 hover:underline"
          >
            contact@vandebharatrising.com
          </a>
        </p>
      </div>
    </div>
  );
}
