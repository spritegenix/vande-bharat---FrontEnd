"use client";

import React from "react";
import Box from "@/components/elements/Box";
import { User } from "@/types/user";
import { PersonalInformation } from "./sections/PersonalInformation";
import { Specializations } from "./sections/Specializations";
import { Achievements } from "./sections/Achievements";
import { useUserStore } from "@/stores/userStore";
import { cn } from "@/lib/utils";

import { useUserById } from "@/queries/user/user.queries";

export default function About({ slug }: { slug?: string }) {
  const { data: cachedUser } = useUserById(slug);
  const { user: currentUser } = useUserStore();

  if (!cachedUser) return null;

  const isOwner = currentUser?._id === cachedUser._id;
  const hasSpecializations = cachedUser.interest && cachedUser.interest.length > 0;
  const hasAchievements = cachedUser.achievements && cachedUser.achievements.length > 0;

  // Show right column if owner (to edit) or if there is data
  const showRightColumn = isOwner || hasSpecializations || hasAchievements;

  // Shared Card Styles
  const cardStyles =
    "rounded-2xl border border-gray-200 dark:border-gray-600 bg-white p-6 shadow-sm  dark:bg-gray-900";

  return (
    <Box className="mx-auto w-full max-w-7xl shadow-none dark:bg-inherit">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Personal Info Card */}
        <div className={cn(cardStyles, "lg:col-span-5 xl:col-span-6")}>
          <PersonalInformation user={cachedUser} />
        </div>

        {/* Right Column: Specializations & Achievements Grouped Card */}
        {showRightColumn && (
          <div className={cn(cardStyles, "flex flex-col gap-8 lg:col-span-5 xl:col-span-6")}>
            <Specializations user={cachedUser} />

            {/* Divider if both exist */}
            {(isOwner || (hasSpecializations && hasAchievements)) && (
              <div className="border-t border-gray-100 dark:border-gray-800" />
            )}

            <Achievements user={cachedUser} />
          </div>
        )}
      </div>
    </Box>
  );
}
