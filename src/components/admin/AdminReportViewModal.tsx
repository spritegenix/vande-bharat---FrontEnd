import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { Post } from "@/types/post";
import {
  useDeletePostMutation,
  useRestorePostMutation,
  useDeleteCommunityMutation,
  useRestoreCommunityMutation,
  useToggleUserBlockMutation,
  useDeleteMarketplaceItemMutation,
  useRestoreMarketplaceItemMutation,
  useDeleteCommentMutation,
  useRestoreCommentMutation,
} from "@/queries/admin/admin.mutation";
import TimePicker from "../elements/TimePicker";
import { formatPublishedDate } from "@/utils/dateSorter";

interface AdminReportViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: any; // Using any because targetId is populated dynamically
}

export default function AdminReportViewModal({
  isOpen,
  onClose,
  report,
}: AdminReportViewModalProps) {
  if (!report) return null;

  const { targetType, targetId, reportCount, reasons, reporters, description } = report;
  const { mutate: deletePost } = useDeletePostMutation(onClose);
  const { mutate: restorePost } = useRestorePostMutation(onClose);
  const { mutate: deleteCommunity } = useDeleteCommunityMutation(onClose);
  const { mutate: restoreCommunity } = useRestoreCommunityMutation(onClose);
  const { mutate: toggleUserBlock } = useToggleUserBlockMutation(onClose); // assuming this hook can accept callbacks, or I need to modify the hook file.
  const { mutate: deleteMarketplaceItem } = useDeleteMarketplaceItemMutation(onClose);
  const { mutate: restoreMarketplaceItem } = useRestoreMarketplaceItemMutation(onClose);
  const { mutate: deleteComment } = useDeleteCommentMutation(onClose);
  const { mutate: restoreComment } = useRestoreCommentMutation(onClose);

  const getAuthorId = () => {
    if (!targetId) return null;
    if (targetType === "Post") return targetId.userId?._id;
    if (targetType === "Community") return targetId.owner?._id;
    if (targetType === "Marketplace" || targetType === "MarketplaceItem")
      return targetId.seller?._id;
    if (targetType === "Comment") return targetId.user?._id;
    if (targetType === "User") return targetId._id;
    return null;
  };

  const getAuthorName = () => {
    if (!targetId) return "Unknown";
    if (targetType === "Post") return targetId.userId?.name;
    if (targetType === "Community") return targetId.owner?.name;
    if (targetType === "Marketplace" || targetType === "MarketplaceItem")
      return targetId.seller?.name;
    if (targetType === "Comment") return targetId.user?.name;
    if (targetType === "User") return targetId.name;
    return "Unknown";
  };

  const getAuthorBlockedStatus = () => {
    if (!targetId) return false;
    if (targetType === "Post") return targetId.userId?.isBlocked;
    if (targetType === "Community") return targetId.owner?.isBlocked;
    if (targetType === "Marketplace" || targetType === "MarketplaceItem")
      return targetId.seller?.isBlocked;
    if (targetType === "Comment") return targetId.user?.isBlocked;
    if (targetType === "User") return targetId.isBlocked;
    return false;
  };

  const authorId = getAuthorId();
  const authorName = getAuthorName();
  const isAuthorBlocked = getAuthorBlockedStatus();

  const handleAction = () => {
    if (!targetId) return;
    if (!window.confirm("Are you sure you want to take this action?")) return;

    const options = { onSuccess: onClose };

    // Helper to determine if we should restore (Admin/CommunityAdmin deleted) or Delete (Active or User deleted)
    const shouldRestore = (item: any) =>
      item.isDeleted && (item.deletionType === "ADMIN" || item.deletionType === "COMMUNITY_ADMIN");

    if (targetType === "Post") {
      shouldRestore(targetId)
        ? restorePost(targetId._id, options)
        : deletePost(targetId._id, options);
    } else if (targetType === "Community") {
      shouldRestore(targetId)
        ? restoreCommunity(targetId._id, options)
        : deleteCommunity(targetId._id, options);
    } else if (targetType === "Marketplace" || targetType === "MarketplaceItem") {
      shouldRestore(targetId)
        ? restoreMarketplaceItem(targetId._id, options)
        : deleteMarketplaceItem(targetId._id, options);
    } else if (targetType === "Comment") {
      shouldRestore(targetId)
        ? restoreComment(targetId._id, options)
        : deleteComment(targetId._id, options);
    } else if (targetType === "User") {
      toggleUserBlock(targetId._id, options);
    }
  };

  const handleBlockAuthor = () => {
    if (!authorId) return;
    const action = isAuthorBlocked ? "unblock" : "block";
    if (!window.confirm(`Are you sure you want to ${action} ${authorName}?`)) return;
    toggleUserBlock(authorId, { onSuccess: onClose });
  };

  const getActionButtonText = () => {
    if (!targetId) return "Action Unavailable";
    if (targetType === "User") return targetId.isBlocked ? "Unban User" : "Ban User";
    if (
      targetType === "Post" ||
      targetType === "Community" ||
      targetType === "Marketplace" ||
      targetType === "MarketplaceItem" ||
      targetType === "Comment"
    ) {
      // If deleted by ADMIN, allow Restore. Otherwise (Active, User deleted, or legacy), allow Delete.
      if (
        targetId.isDeleted &&
        (targetId.deletionType === "ADMIN" || targetId.deletionType === "COMMUNITY_ADMIN")
      )
        return targetType === "Marketplace" || targetType === "MarketplaceItem"
          ? "Undo"
          : "Restore";
      return "Delete";
    }
    return "Take Action";
  };

  const getActionVariant = () => {
    if (!targetId) return "secondary";
    if (targetType === "User" && targetId.isBlocked) return "outline";
    if (
      targetId.isDeleted &&
      (targetId.deletionType === "ADMIN" || targetId.deletionType === "COMMUNITY_ADMIN")
    )
      return "outline";
    return "destructive";
  };

  const renderContent = () => {
    switch (targetType) {
      case "Post":
        const post = targetId as Post;
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Avatar className="h-10 w-10">
                <AvatarImage src={post.userId?.avatar} />
                <AvatarFallback>{post.userId?.name?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{post.userId?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatPublishedDate(post.createdAt)}
                </p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-sm dark:text-gray-300">{post.content}</p>
            {post.attachments?.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {post.attachments.map((att: any, idx: number) => (
                  <div
                    key={idx}
                    className="relative aspect-video w-full overflow-hidden rounded border dark:border-gray-700"
                  >
                    {att.type === "IMAGE" ? (
                      <img src={att.url} alt="Att" className="h-full w-full object-contain" />
                    ) : (
                      <video src={att.url} controls className="h-full w-full object-contain" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      // ... similar simplifications for other types ...
      case "User":
        const user = targetId;
        return (
          <div className="flex flex-col items-center space-y-4">
            {user.isBlocked && (
              <div className="rounded bg-red-100 p-2 text-center font-bold text-red-700 dark:bg-red-900/30 dark:text-red-400">
                User Banned
              </div>
            )}
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.avatar} />
              <AvatarFallback>{user.name?.[0]}</AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h3 className="text-xl font-bold">{user.name}</h3>
              <p>@{user.slug}</p>
              <p>{user.email}</p>
            </div>
            {user.bio && (
              <div className="rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-900">
                <p className="font-semibold">Bio:</p>
                <p className="dark:text-gray-300">{user.bio}</p>
              </div>
            )}
          </div>
        );
      case "Community":
        const comm = targetId;
        return (
          <div className="space-y-4">
            <div className="relative h-32 w-full bg-gray-100">
              {comm.banner && (
                <Image src={comm.banner} fill alt="Banner" className="object-cover" />
              )}
            </div>
            <div className="flex gap-4">
              <Avatar className="-mt-8 h-16 w-16 border-4 border-white">
                <AvatarImage src={comm.avatar} />
                <AvatarFallback>{comm.name?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg">{comm.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {comm.members?.length} members
                </p>
              </div>
            </div>
            <p className="rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-900 dark:text-gray-300">
              {comm.description}
            </p>
          </div>
        );
      case "Marketplace":
      case "MarketplaceItem":
        const item = targetId;
        return (
          <div className="space-y-4">
            {item.attachments?.[0] && (
              <div className="h-64 w-full overflow-hidden rounded bg-gray-100 dark:bg-gray-800">
                <img
                  src={item.attachments[0].url}
                  className="h-full w-full object-contain"
                  alt={item.title}
                />
              </div>
            )}
            <div>
              <h3 className="font-bold">{item.title}</h3>
              <p className="font-bold text-green-600">
                {item.currency} {item.price}
              </p>
            </div>
            <p className="rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-900 dark:text-gray-300">
              {item.description}
            </p>
          </div>
        );
      case "Comment":
        const comment = targetId;
        const isReply = !!comment.parentCommentId;

        return (
          <div className="space-y-6">
            {/* 1. Context: Parent Post Preview */}
            {comment.postId && (
              <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-500">
                  <span className="uppercase tracking-wider">Replying to Post</span>
                  <span>•</span>
                  <span>{formatPublishedDate(comment.postId.createdAt)}</span>
                </div>

                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.postId.userId?.avatar} />
                    <AvatarFallback>{comment.postId.userId?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {comment.postId.userId?.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">
                      {comment.postId.content}
                    </p>
                    {comment.postId.attachments?.length > 0 && (
                      <div className="mt-2 flex items-center gap-2 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-900 dark:text-gray-400">
                        <span>📎 {comment.postId.attachments.length} Attachment(s)</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. Visual Thread Area */}
            <div className="relative pl-2">
              {/* If Reply: Show Parent Comment */}
              {isReply && (
                <div className="relative mb-6">
                  {/* Vertical Thread Line connecting Parent to Child */}
                  <div className="absolute left-5 top-10 h-full w-0.5 bg-gray-200 dark:bg-gray-800" />

                  <div className="flex gap-3">
                    <Avatar className="h-10 w-10 border-2 border-transparent">
                      <AvatarImage src={comment.parentCommentId.user?.avatar} />
                      <AvatarFallback>
                        {comment.parentCommentId.user?.name?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="rounded-2xl bg-gray-50 px-4 py-3 dark:bg-gray-900">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-900 dark:text-gray-100">
                            {comment.parentCommentId.user?.name || "Unknown User"}
                          </span>
                          <span className="text-xs text-gray-400">Parent Comment</span>
                        </div>
                        <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                          {comment.parentCommentId.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* The Reported Comment */}
              <div className={`relative ${isReply ? "pl-12" : ""}`}>
                {/* Curve Line for Reply */}
                {isReply && (
                  <div className="absolute left-5 top-[-24px] h-12 w-8 rounded-bl-xl border-b-2 border-l-2 border-gray-200 dark:border-gray-800" />
                )}

                <div className="flex gap-3">
                  <Avatar className="h-10 w-10 ring-2 ring-red-500 ring-offset-2 ring-offset-white dark:ring-offset-gray-950">
                    <AvatarImage src={comment.user?.avatar} />
                    <AvatarFallback>{comment.user?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="rounded-2xl border-2 border-red-100 bg-red-50/50 px-4 py-3 dark:border-red-900/30 dark:bg-red-900/10">
                      <div className="mb-1 flex items-center justify-between">
                        <div>
                          <span className="mr-2 font-bold text-red-700 dark:text-red-400">
                            {comment.user?.name}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatPublishedDate(comment.createdAt)}
                          </span>
                        </div>
                        <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-600 dark:bg-red-900/40 dark:text-red-300">
                          Reported
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <p>Unknown Type</p>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Report Details</DialogTitle>
        </DialogHeader>

        {/* Report Stats */}
        <div className="mb-4 rounded-md bg-orange-50 p-3 dark:bg-orange-900/20">
          <div className="flex items-center gap-2 text-sm font-medium text-orange-800 dark:text-orange-300">
            <span className="rounded-full bg-orange-200 px-2 py-0.5 text-xs text-orange-900 dark:bg-orange-800 dark:text-orange-100">
              {reportCount || 1} Reports
            </span>
            <span>Reasons: {reasons?.join(", ") || report.reason}</span>
          </div>
          <div className="mt-1 text-xs text-orange-700 dark:text-orange-400">
            Reporters: {reporters?.map((r: any) => r.name).join(", ") || report.reporter?.name}
          </div>
          {description && (
            <div className="mt-2 text-sm italic text-gray-600 dark:text-gray-400">
              "Sample: {description}"
            </div>
          )}
        </div>

        <div className="mt-2">
          {targetId ? renderContent() : <p className="text-red-500">Content not found.</p>}
        </div>

        <div className="-mx-6 -mb-6 mt-4 flex justify-end gap-2 bg-gray-50 p-4 dark:bg-gray-900/50">
          {authorId && targetType !== "User" && (
            <Button
              variant={isAuthorBlocked ? "outline" : "destructive"}
              onClick={handleBlockAuthor}
            >
              {isAuthorBlocked ? "Unblock" : "Block"} {authorName}
            </Button>
          )}
          {targetId && (
            <Button variant={getActionVariant()} onClick={handleAction}>
              {getActionButtonText()}
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
