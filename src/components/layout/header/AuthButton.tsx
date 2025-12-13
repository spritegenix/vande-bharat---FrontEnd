import React from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import Button from "@/components/elements/Button";
import Link from "next/link";
import UserProfile from "./UserButton";
import { UserButton, useUser } from "@clerk/nextjs";

interface AuthButtonProps {
  className?: string;
  variant?: string;
  size?: "sm" | "md" | "lg";
}

export default function AuthButton({ className, variant, size }: AuthButtonProps) {
  const { user } = useUser();
  return (
    <>
      {!user ? (
        <Button
          as={Link}
          href="/login?redirect_url=/feed"
          prefetch={true}
          className={className}
          variant={variant}
          size={size}
        >
          Log In
        </Button>
      ) : (
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <UserProfile className="sm:ms-auto" />
                {/* <UserButton
                  appearance={{
                    elements: {
                      userButtonAvatarBox: "h-10 w-10",
                    },
                  }}
                /> */}
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="px-2 py-1 text-xs">
              Profile
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </>
  );
}
