export default function PostSkeleton() {
  return (
    <div className="mx-auto my-5 max-w-[500px] rounded-xl bg-white shadow-md dark:bg-[#252728] md:my-6 xl:max-w-[680px]">
      <div className="flex items-center gap-3 p-3">
        {/* Avatar Skeleton */}
        <div className="h-10 w-10 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />

        {/* Header Info Skeleton */}
        <div className="flex flex-col gap-2">
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-3 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="space-y-2 px-3">
        <div className="h-4 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-4/6 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
      </div>

      {/* Media Skeleton (simulating typical post image height) */}
      <div className="mt-3 h-64 w-full animate-pulse bg-gray-200 dark:bg-gray-700" />

      {/* Footer Skeleton */}
      <div className="mt-2 flex items-center justify-between px-4 py-3">
        <div className="flex gap-4">
          <div className="h-6 w-6 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />
          <div className="h-6 w-6 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />
          <div className="h-6 w-6 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />
        </div>
        <div className="h-6 w-6 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  );
}
