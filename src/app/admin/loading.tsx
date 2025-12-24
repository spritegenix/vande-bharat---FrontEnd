import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      <span className="ml-2 text-gray-500 dark:text-gray-400">Loading...</span>
    </div>
  );
}
