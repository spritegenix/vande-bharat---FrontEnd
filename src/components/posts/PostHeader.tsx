import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Image from "next/image";
import Link from "next/link";
import { formatPublishedDate } from "@/utils/dateSorter";

import { Post } from "@/types/post";
export default function PostHeader({ post }: { post: Post }) {
  return (
    <div className="flex items-center gap-x-3">
      <Avatar>
        <AvatarImage src={post?.userId?.avatar} />
        <AvatarFallback>
          <Image
            src="/images/profile/profileplaceholder.jpg"
            alt="fallback"
            height={50}
            width={50}
          />
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <Link href={`/profile/${post?.userId?.slug}`} className="hover:underline">
          <p className="font-bold text-gray-900 dark:text-gray-100">{post?.userId?.name}</p>
        </Link>
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <span>@{post?.userId?.slug}</span>
          <span>•</span>
          <span>{formatPublishedDate(post?.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
