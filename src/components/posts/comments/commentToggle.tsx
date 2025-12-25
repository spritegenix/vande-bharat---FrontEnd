import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPublishedDate } from "@/utils/dateSorter";

import { useDeleteComment, useUpdateComment } from "@/queries/posts/posts.mutation";
import { useUserStore } from "@/stores/userStore";
import { CustomTextarea } from "@/components/CustomTextArea";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteModal";
import { useAuthAxios } from "@/lib/axios";
import CreateComment from "./CreateComment"; // Import CreateComment

import CommentReportMenu from "@/components/reports/CommentReportMenu";

interface UserInfo {
  _id: string;
  slug: string;
  name: string;
  avatar: string;
}
interface Comment {
  _id: string;
  userId: UserInfo;
  content: string;
  createdAt: string;
  replies: Comment[]; // Add replies array for nested comments
}
export default function CommentItem({
  c,
  postId,
  depth,
  postAuthorId,
}: {
  c: Comment;
  postId: string;
  depth: number;
  postAuthorId: string;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(c.content);
  const [showReplyInput, setShowReplyInput] = useState(false); // State to control reply input visibility
  const { mutate: updateCommentMutate, isPending } = useUpdateComment();
  const { mutate: deleteCommentMutate, isPending: isDeleting } = useDeleteComment();
  const { user } = useUserStore();
  const axios = useAuthAxios();
  const handleEdit = () => {
    //axios post
    updateCommentMutate({
      commentId: c._id,
      content: editValue,
    });

    setIsEditing(false);
  };

  const isCommentAuthor = c?.userId?._id === user?._id;
  const isPostAuthor = postAuthorId === user?._id;

  return (
    <div className="group relative">
      <div className="flex gap-3 py-3">
        {/* Avatar */}
        <Link href={`/profile/${c?.userId?.slug}`} className="relative z-10 flex-shrink-0">
          <Avatar className="h-8 w-8 ring-2 ring-background">
            <AvatarImage src={c?.userId?.avatar} />
            <AvatarFallback>
              <Image
                src="/images/profile/profileplaceholder.jpg"
                alt="fallback"
                height={32}
                width={32}
                className="rounded-full"
              />
            </AvatarFallback>
          </Avatar>
        </Link>

        {/* Main Content Area */}
        <div className="min-w-0 flex-1">
          {/* Comment Bubble */}
          <div className="rounded-2xl">
            {/* Header (Name, Date, Actions) */}
            <div className="mb-1 flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <Link
                  href={`/profile/${c?.userId?.slug}`}
                  className="text-sm font-semibold text-gray-900 hover:underline dark:text-gray-100"
                >
                  {c?.userId?.name}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {formatPublishedDate(c.createdAt)}
                </span>
              </div>

              {/* Actions Menu - Always Visible */}
              <div className="flex items-center gap-1 px-4">
                {!isCommentAuthor && (
                  <CommentReportMenu commentId={c._id} commentAuthorId={c.userId._id} />
                )}
                {isCommentAuthor && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-auto w-auto text-muted-foreground hover:text-blue-600"
                    onClick={() => setIsEditing((prev) => !prev)}
                  >
                    <Pencil size={14} />
                  </Button>
                )}
                {(isCommentAuthor || isPostAuthor) && (
                  <ConfirmDeleteDialog
                    onConfirm={() => deleteCommentMutate(c._id)}
                    loading={isDeleting}
                    trigger={
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-auto w-auto p-1 text-muted-foreground hover:text-red-600"
                        disabled={isDeleting}
                      >
                        <Trash2 size={14} />
                      </Button>
                    }
                  />
                )}
              </div>
            </div>

            {/* Comment Body */}
            <div className="text-foreground/90 whitespace-pre-wrap text-sm leading-relaxed">
              {!isEditing ? (
                c.content
              ) : (
                <div className="mt-2 space-y-2">
                  <CustomTextarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="min-h-[60px] border-gray-200 bg-white text-sm dark:border-gray-800 dark:bg-gray-950"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleEdit} className="h-7 px-3 text-xs text-white">
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsEditing(false)}
                      className="h-7 px-3 text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Reply Button & Form (Outside Bubble) */}
          {!isEditing && depth < 1 && (
            <div className="ml-1 mt-1">
              <button
                onClick={() => setShowReplyInput((prev) => !prev)}
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Reply
              </button>
            </div>
          )}

          {showReplyInput && (
            <div className="mt-3">
              <CreateComment
                postId={postId}
                parentCommentId={c._id}
                onCommentCreated={() => setShowReplyInput(false)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Replies (Nested) */}
      {c.replies && c.replies.length > 0 && (
        <div className="relative pl-11">
          {/* Thread Line - Explicit Colors for Visibility */}
          <div className="absolute bottom-0 left-[19px] top-0 w-px bg-gray-200 dark:bg-gray-700" />

          <div className="space-y-4">
            {c.replies.map((reply) => (
              <CommentItem
                c={reply}
                key={reply._id}
                postId={postId}
                depth={depth + 1}
                postAuthorId={postAuthorId}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
