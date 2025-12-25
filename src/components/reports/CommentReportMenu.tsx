import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Flag } from "lucide-react";
import ReportModal from "./ReportModal";
import { useUserStore } from "@/stores/userStore";

interface CommentReportMenuProps {
  commentId: string;
  commentAuthorId: string;
}

export default function CommentReportMenu({ commentId, commentAuthorId }: CommentReportMenuProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMenuOpen, setCurrentMenuOpen] = useState(false);

  const { user } = useUserStore();

  const isOwnComment = commentAuthorId === user?._id;

  // Don't show report menu for own comments
  if (isOwnComment) {
    return null;
  }

  return (
    <>
      <DropdownMenu open={currentMenuOpen} onOpenChange={setCurrentMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
          >
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setCurrentMenuOpen(false);
              setIsModalOpen(true);
            }}
          >
            <Flag className="mr-2 h-4 w-4" />
            Report Comment
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        targetType="Comment"
        targetId={commentId}
      />
    </>
  );
}
