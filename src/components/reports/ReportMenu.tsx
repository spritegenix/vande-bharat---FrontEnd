import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Flag, UserMinus, ShieldAlert } from "lucide-react";
import { Post } from "@/types/post";
import ReportModal from "./ReportModal";
import { ReportTargetType } from "@/types/report";
import { useUserStore } from "@/stores/userStore";

interface ReportMenuProps {
  post: Post;
}

export default function ReportMenu({ post }: ReportMenuProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMenuOpen, setCurrentMenuOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{
    type: ReportTargetType;
    id: string;
  } | null>(null);

  const { user } = useUserStore();

  const handleReport = (type: ReportTargetType, id: string) => {
    // Determine the report target
    setReportTarget({ type, id });
    // Close the dropdown explicitly
    setCurrentMenuOpen(false);
    // Open the modal
    setIsModalOpen(true);
  };

  const isOwnPost = post.userId?._id === user?._id;

  // If it's your own post, you shouldn't report it (and user reporting is also irrelevant).
  if (isOwnPost) {
    return null;
  }

  return (
    <>
      <DropdownMenu open={currentMenuOpen} onOpenChange={setCurrentMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              handleReport("Post", post._id);
            }}
          >
            <Flag className="mr-2 h-4 w-4" />
            Report Post
          </DropdownMenuItem>
          {post.userId?._id && post.userId._id !== user?._id && (
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                handleReport("User", post.userId._id);
              }}
            >
              <UserMinus className="mr-2 h-4 w-4" />
              Report User
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {reportTarget && (
        <ReportModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setReportTarget(null);
          }}
          targetType={reportTarget.type}
          targetId={reportTarget.id}
        />
      )}
    </>
  );
}
