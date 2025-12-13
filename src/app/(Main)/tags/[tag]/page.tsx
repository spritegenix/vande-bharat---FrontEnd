"use client";

import FeedsSection from "@/components/FeedsSection";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useFetchTagPosts } from "@/queries/posts/posts.queries";
import React from "react";

export default function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const resolvedParams = React.use(params);
  const decodedTag = decodeURIComponent(resolvedParams.tag);
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useFetchTagPosts(decodedTag);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen">
      <div className="mb-4 rounded-lg bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-bold">#{decodedTag}</h1>
      </div>
      <FeedsSection
        posts={data?.pages.flatMap((page) => page.posts) ?? []}
        isLoading={isLoading}
        isError={isError}
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
      />
    </div>
  );
}
