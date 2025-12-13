import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileSkeleton() {
  return (
    <div className="min-h-screen">
      {/* Cover Image Skeleton */}
      <div className="relative w-full pb-56 md:pb-36 lg:pb-24">
        {/* Cover Image Skeleton mimicking src/components/profile/main/CoverImage.tsx */}
        <div className="relative h-[150px] w-full md:h-[350px] lg:h-[400px]">
          <Skeleton className="h-full w-full rounded-none bg-gray-200 dark:bg-gray-800" />
        </div>

        {/* Profile Info Section */}
        <div className="absolute bottom-6 w-full md:-bottom-4 lg:-bottom-0">
          <div className="relative flex w-full flex-col items-center justify-between md:flex-row md:items-end">
            <div className="flex flex-col lg:flex-row lg:items-end lg:space-x-4">
              {/* Avatar Skeleton */}
              <div className="relative h-40 w-40 md:left-1/3 md:h-44 md:w-44 lg:left-4">
                <Skeleton className="h-full w-full rounded-full border-4 border-white bg-gray-200 dark:bg-gray-800" />
              </div>

              {/* Name Skeleton */}
              <div className="m-5 flex flex-col items-center gap-2 md:items-start">
                <Skeleton className="h-8 w-48 bg-gray-200 dark:bg-gray-800" />
                <Skeleton className="h-4 w-32 bg-gray-200 dark:bg-gray-800" />
              </div>
            </div>

            {/* Action Button Skeleton */}
            <div className="md:m-5 md:mr-9">
              <Skeleton className="h-10 w-24 rounded-md bg-gray-200 dark:bg-gray-800" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Skeleton */}
      <div className="mt-24 px-4 md:mt-16 lg:mt-5">
        <div className="flex gap-4 border-b border-gray-200 pb-2 dark:border-gray-800">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-md bg-gray-200 dark:bg-gray-800" />
          ))}
        </div>

        {/* Feed Skeleton */}
        <div className="mt-6 space-y-6">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="mx-auto max-w-[680px] rounded-xl bg-white p-4 shadow-sm dark:bg-[#252728]"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-800" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32 bg-gray-200 dark:bg-gray-800" />
                  <Skeleton className="h-3 w-20 bg-gray-200 dark:bg-gray-800" />
                </div>
              </div>
              <Skeleton className="mt-4 h-48 w-full rounded-md bg-gray-200 dark:bg-gray-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
