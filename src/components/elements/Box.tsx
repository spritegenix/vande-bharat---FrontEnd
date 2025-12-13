import { cn } from "@/lib/utils";
import React, { ReactNode } from "react";

export default function Box({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto my-5 max-w-[500px] rounded-xl bg-white shadow-md transition-shadow duration-200 hover:shadow-lg dark:bg-[#252728] md:my-6 xl:max-w-[680px]",
        className,
      )}
    >
      {children}
    </div>
  );
}
