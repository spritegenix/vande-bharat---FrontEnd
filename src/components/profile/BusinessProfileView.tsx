import React from "react";
import BusinessProfileTabs from "@/components/profile/business/BusinessProfileTabs";
import { Button } from "@/components/ui/button";
import { useToggleFollowPage } from "@/queries/page/page.mutations";
import { useUserStore } from "@/stores/userStore";
import { useRouter } from "next/navigation";
import { Edit, Eye, ShieldCheck } from "lucide-react";

interface BusinessProfileViewProps {
  page: any;
  slug: string;
}

export default function BusinessProfileView({ page, slug }: BusinessProfileViewProps) {
  const { user } = useUserStore();
  const router = useRouter();
  const { mutate: toggleFollow, isPending } = useToggleFollowPage();

  const pageData = page?.data || page;

  const isOwner = user?._id === pageData.owner; // Note: page.owner might be ID
  // Backend getPageBySlug returns isOwner boolean too.
  const canEdit = pageData.isOwner || pageData.isAdmin;

  return (
    <div>
      {/* Header Section */}
      <div className="relative w-full pb-32 md:pb-24">
        {/* Cover Image */}
        <div className="relative h-48 w-full overflow-hidden bg-gray-200 md:h-64 lg:h-80">
          {pageData.banner ? (
            <img src={pageData.banner} alt="Cover" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-gray-300 to-gray-400" />
          )}
        </div>

        {/* Info Section */}
        <div className="absolute -bottom-16 left-0 flex w-full flex-col items-center justify-between px-4 md:-bottom-12 md:flex-row md:items-end md:px-8">
          <div className="flex flex-col items-center gap-4 md:flex-row md:items-end md:gap-6">
            {/* Avatar */}
            <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-white bg-white shadow-lg md:h-40 md:w-40">
              {pageData.avatar ? (
                <img src={pageData.avatar} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary text-4xl font-bold text-white">
                  {pageData.name?.[0]}
                </div>
              )}
            </div>

            {/* Name & Stats */}
            <div className="mb-4 text-center md:text-left">
              <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">{pageData.name}</h1>
              <div className="mt-1 flex items-center justify-center gap-2 text-gray-500 md:justify-start">
                <span>{pageData.followersCount || 0} Followers</span>
                <span>•</span>
                <span>{pageData.category || "Business"}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex gap-3 md:mb-4">
            {canEdit ? (
              <Button
                onClick={() => router.push(`/business/${pageData.slug}/dashboard`)}
                className="gap-2"
              >
                <Edit className="h-4 w-4" /> Manage Page
              </Button>
            ) : (
              <Button
                onClick={() => toggleFollow(slug)}
                disabled={isPending}
                variant={pageData.isFollowing ? "outline" : "default"}
              >
                {pageData.isFollowing ? "Following" : "Follow"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12 px-2 md:px-0">
        <BusinessProfileTabs page={pageData} />
      </div>
    </div>
  );
}
