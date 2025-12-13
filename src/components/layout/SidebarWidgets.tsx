import React from "react";
import {
  useSuggestedCommunities,
  useSuggestedPeople,
  useTrendingTags,
} from "@/queries/suggestion.queries";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useSendRequest } from "@/queries/user/user.mutation";
import { useJoinCommunity } from "@/queries/community/community.mutation";
import { toast } from "sonner";

export function TrendingTagsWidget() {
  const { data: tags, isLoading } = useTrendingTags();

  if (isLoading)
    return (
      <div className="animate-pulse space-y-4 rounded-xl bg-gray-50/50 p-4 dark:bg-gray-800/50">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-1">
            <div className="h-3 w-1/4 rounded bg-gray-200 dark:bg-gray-700"></div>
            <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700"></div>
            <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700"></div>
          </div>
        ))}
      </div>
    );

  if (!tags?.data || tags.data.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-[#252728]">
      <h3 className="border-b border-gray-100 px-4 py-3 text-lg font-extrabold text-gray-900 dark:border-gray-700 dark:text-gray-100">
        What's happening
      </h3>
      <div className="flex flex-col">
        {tags.data.map((item: any, index: number) => (
          <Link
            key={item.tag}
            href={`/tags/${item.tag.replace("#", "")}`}
            className="flex cursor-pointer flex-col px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Trending in Bharat</span>
              <span className="group rounded-full p-1 hover:bg-blue-50 hover:text-blue-500 dark:hover:bg-blue-900/30 dark:hover:text-blue-400">
                #{index + 1}
              </span>
            </div>
            <span className="pt-0.5 text-sm font-bold text-gray-900 dark:text-gray-100">
              {item.tag}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatCount(item.count)} posts
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

const formatCount = (count: number) => {
  if (count >= 1000000) return (count / 1000000).toFixed(1) + "M";
  if (count >= 1000) return (count / 1000).toFixed(1) + "K";
  return count;
};

export function SuggestedPeopleWidget() {
  const { data: people, isLoading } = useSuggestedPeople();
  const { mutate: sendRequest } = useSendRequest();

  const handleFollow = (userId: string) => {
    sendRequest({ toUserId: userId });
  };

  if (isLoading)
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="animate-spin text-gray-400" />
      </div>
    );
  if (!people?.data || people.data.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-[#252728]">
      <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-gray-100">
        People You May Know
      </h3>
      <div className="space-y-4">
        {people.data.map((user: any) => (
          <div key={user._id} className="flex items-center justify-between">
            <Link href={`/profile/${user.slug}`} className="flex min-w-0 items-center gap-2">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.name?.[0]}</AvatarFallback>
              </Avatar>
              <div className="truncate">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                  {user.name}
                </p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">@{user.slug}</p>
              </div>
            </Link>
            <Button size="sm" variant="outline" onClick={() => handleFollow(user._id)}>
              Follow
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SuggestedCommunityItem({ comm }: { comm: any }) {
  return (
    <div className="flex items-center justify-between">
      <Link href={`/community/${comm.slug}`} className="flex min-w-0 items-center gap-2">
        <Avatar className="h-10 w-10 rounded-md">
          <AvatarImage src={comm.avatar} />
          <AvatarFallback>{comm.name?.[0]}</AvatarFallback>
        </Avatar>
        <div className="truncate">
          <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {comm.name}
          </p>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">
            {comm.memberCount} members
          </p>
        </div>
      </Link>
      <Button size="sm" variant="outline" asChild>
        <Link href={`/community/${comm.slug}`}>View</Link>
      </Button>
    </div>
  );
}

export function SuggestedCommunitiesWidget() {
  const { data: communities, isLoading } = useSuggestedCommunities();

  if (isLoading)
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="animate-spin text-gray-400" />
      </div>
    );
  if (!communities?.data || communities.data.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-[#252728]">
      <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-gray-100">
        Suggested Communities
      </h3>
      <div className="space-y-4">
        {communities.data.map((comm: any) => (
          <SuggestedCommunityItem key={comm._id} comm={comm} />
        ))}
      </div>
    </div>
  );
}
