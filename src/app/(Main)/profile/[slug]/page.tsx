"use client";
import ProfileSkeleton from "@/components/skeletons/ProfileSkeleton";
import CoverImage from "@/components/profile/CoverImage";
import ProfileCategory from "@/components/profile/ProfileCategory";
import { useUserById } from "@/queries/user/user.queries";
import { useGetPageBySlug } from "@/queries/page/page.queries";
import BusinessProfileView from "@/components/profile/BusinessProfileView";
import { useParams } from "next/navigation";
import React from "react";

// Existing User View Logic
const UserProfileSection = ({ user, slug }: { user: any; slug: string }) => (
  <div>
    <CoverImage
      coverImage={user?.banner}
      profileImage={user?.avatar}
      name={user?.name}
      followStatus={user?.followStatus}
      profileId={user?._id}
    />
    <ProfileCategory slug={slug} />
  </div>
);

export default function IndividualProfilePage() {
  const params = useParams();
  const slug = params.slug as string;

  // Fetch both parallely
  // Note: One will likely fail (404).
  const { data: user, isLoading: userLoading } = useUserById(slug);
  const { data: page, isLoading: pageLoading } = useGetPageBySlug(slug);

  const isLoading = userLoading || pageLoading;

  if (isLoading) return <ProfileSkeleton />;

  if (user) {
    return <UserProfileSection user={user} slug={slug} />;
  }

  if (page) {
    return <BusinessProfileView page={page} slug={slug} />;
  }

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center">
      <h2 className="text-xl font-semibold">Profile not found</h2>
      <p className="text-gray-500">The user or page you are looking for does not exist.</p>
    </div>
  );
}
