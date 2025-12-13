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
} from "@/queries/admin/admin.mutation";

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

  const getAuthorId = () => {
    if (!targetId) return null;
    if (targetType === "Post") return targetId.userId?._id;
    if (targetType === "Community") return targetId.owner?._id;
    if (targetType === "Marketplace") return targetId.seller?._id;
    if (targetType === "User") return targetId._id;
    return null;
  };

  const getAuthorName = () => {
    if (!targetId) return "Unknown";
    if (targetType === "Post") return targetId.userId?.name;
    if (targetType === "Community") return targetId.owner?.name;
    if (targetType === "Marketplace") return targetId.seller?.name;
    if (targetType === "User") return targetId.name;
    return "Unknown";
  };

  const getAuthorBlockedStatus = () => {
    if (!targetId) return false;
    if (targetType === "Post") return targetId.userId?.isBlocked;
    if (targetType === "Community") return targetId.owner?.isBlocked;
    if (targetType === "Marketplace") return targetId.seller?.isBlocked;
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

    if (targetType === "Post") {
      targetId.isDeleted ? restorePost(targetId._id, options) : deletePost(targetId._id, options);
    } else if (targetType === "Community") {
      targetId.isDeleted
        ? restoreCommunity(targetId._id, options)
        : deleteCommunity(targetId._id, options);
    } else if (targetType === "Marketplace") {
      targetId.isDeleted
        ? restoreMarketplaceItem(targetId._id, options)
        : deleteMarketplaceItem(targetId._id, options);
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
    if (targetType === "Post" || targetType === "Community" || targetType === "Marketplace")
      return targetId.isDeleted ? "Restore" : "Delete";
    return "Take Action";
  };

  const getActionVariant = () => {
    if (!targetId) return "secondary";
    if (targetType === "User" && targetId.isBlocked) return "outline";
    if (targetId.isDeleted) return "outline";
    return "destructive";
  };

  const renderContent = () => {
    switch (targetType) {
      case "Post":
        const post = targetId as Post;
        return (
          <div className="space-y-4">
            {post.isDeleted && (
              <div className="rounded bg-red-100 p-2 text-center font-bold text-red-700">
                Content Deleted
              </div>
            )}
            <div className="flex items-center gap-2">
              <Avatar className="h-10 w-10">
                <AvatarImage src={post.userId?.avatar} />
                <AvatarFallback>{post.userId?.name?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{post.userId?.name}</p>
                <p className="text-xs text-gray-500">
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-sm">{post.content}</p>
            {post.attachments?.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {post.attachments.map((att: any, idx: number) => (
                  <div
                    key={idx}
                    className="relative aspect-video w-full overflow-hidden rounded border"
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
              <div className="rounded bg-red-100 p-2 text-center font-bold text-red-700">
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
              <div className="bg-gray-50 p-3 text-sm">
                <p className="font-semibold">Bio:</p>
                <p>{user.bio}</p>
              </div>
            )}
          </div>
        );
      case "Community":
        const comm = targetId;
        return (
          <div className="space-y-4">
            {comm.isDeleted && (
              <div className="rounded bg-red-100 p-2 text-center font-bold text-red-700">
                Deleted
              </div>
            )}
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
                <p className="text-sm text-gray-500">{comm.members?.length} members</p>
              </div>
            </div>
            <p className="bg-gray-50 p-3 text-sm">{comm.description}</p>
          </div>
        );
      case "Marketplace":
        const item = targetId;
        return (
          <div className="space-y-4">
            {item.isDeleted && (
              <div className="rounded bg-red-100 p-2 text-center font-bold text-red-700">
                Deleted
              </div>
            )}
            {item.attachments?.[0] && (
              <img src={item.attachments[0].url} className="w-full rounded" alt={item.title} />
            )}
            <div>
              <h3 className="font-bold">{item.title}</h3>
              <p className="font-bold text-green-600">
                {item.currency} {item.price}
              </p>
            </div>
            <p className="bg-gray-50 p-3 text-sm">{item.description}</p>
          </div>
        );
      case "Comment":
        const comment = targetId;
        return (
          <div className="space-y-4">
            {comment.isDeleted && (
              <div className="rounded bg-red-100 p-2 text-center font-bold text-red-700">
                Deleted
              </div>
            )}
            <div className="flex items-center gap-2">
              <Avatar className="h-10 w-10">
                <AvatarImage src={comment.userId?.avatar} />
                <AvatarFallback>{comment.userId?.name?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{comment.userId?.name}</p>
                <p className="text-xs text-gray-500">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <p className="bg-gray-50 p-3 text-sm">{comment.content}</p>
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
        <div className="mb-4 rounded-md bg-orange-50 p-3">
          <div className="flex items-center gap-2 text-sm font-medium text-orange-800">
            <span className="rounded-full bg-orange-200 px-2 py-0.5 text-xs text-orange-900">
              {reportCount || 1} Reports
            </span>
            <span>Reasons: {reasons?.join(", ") || report.reason}</span>
          </div>
          <div className="mt-1 text-xs text-orange-700">
            Reporters: {reporters?.map((r: any) => r.name).join(", ") || report.reporter?.name}
          </div>
          {description && (
            <div className="mt-2 text-sm italic text-gray-600">"Sample: {description}"</div>
          )}
        </div>

        <div className="mt-2">
          {targetId ? renderContent() : <p className="text-red-500">Content not found.</p>}
        </div>

        <div className="-mx-6 -mb-6 mt-4 flex justify-end gap-2 bg-gray-50 p-4">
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
