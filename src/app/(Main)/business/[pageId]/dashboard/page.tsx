"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuthAxios } from "@/lib/axios";
import {
  Loader2,
  TrendingUp,
  Store,
  Plus,
  Crown,
  Package,
  Settings,
  Edit,
  Trash2,
  ExternalLink,
  Camera,
  Image as ImageIcon,
  Loader,
  BadgeCheck,
  Lock,
  Star,
  BarChart3,
  Eye,
  MousePointerClick,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubscriptionPricingModal } from "@/components/marketplace/SubscriptionPricingModal";
import { getMyPages } from "@/queries/user/user.api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useGetPageListings } from "@/queries/marketplace/queries";
import { useUpdatePage, useDeletePage } from "@/queries/page/page.mutations";
import { useGetPagePosts } from "@/queries/page/page.queries";
import { uploadMediaFiles } from "@/stores/editorStore";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import ImageCropperModal from "@/components/common/ImageCropperModal";

function SettingsTab({ page }: { page: any }) {
  const { mutate: updatePage, isPending: isUpdating } = useUpdatePage();
  const { mutate: deletePage, isPending: isDeleting } = useDeletePage();
  const axios = useAuthAxios();

  const [formData, setFormData] = useState({
    name: page.name || "",
    description: page.description || "",
  });

  // Cropper State
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [cropperImg, setCropperImg] = useState<string | null>(null);
  const [cropperAspect, setCropperAspect] = useState(1);
  const [cropperType, setCropperType] = useState<"avatar" | "banner">("avatar");

  const handleSave = () => {
    updatePage({ slug: page.slug, data: formData });
  };

  const handleFileSelect = (file: File, type: "avatar" | "banner") => {
    const reader = new FileReader();
    reader.onload = () => {
      setCropperImg(reader.result as string);
      setCropperType(type);
      setCropperAspect(type === "avatar" ? 1 : 3 / 1); // 1:1 for avatar, 3:1 for banner
      setIsCropperOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCropSave = async (croppedBlob: Blob) => {
    try {
      setIsCropperOpen(false);
      toast.info("Uploading image...");

      const file = new File([croppedBlob], `${cropperType}.jpg`, { type: "image/jpeg" });
      const uploaded = await uploadMediaFiles(axios, [file]);

      if (uploaded && uploaded.length > 0) {
        const url = uploaded[0].url;
        updatePage({ slug: page.slug, data: { [cropperType]: url } });
      }
    } catch (error) {
      console.error(error);
      toast.error("Upload failed");
    }
  };

  return (
    <div className="space-y-8">
      <ImageCropperModal
        isOpen={isCropperOpen}
        onClose={() => setIsCropperOpen(false)}
        imageSrc={cropperImg}
        aspect={cropperAspect}
        onCropComplete={handleCropSave}
      />

      {/* Branding Section */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b bg-gray-50 p-4 font-semibold text-gray-800 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-gray-100">
          Branding
        </div>
        <div className="space-y-6 p-6">
          {/* Banner */}
          <div>
            <Label>Cover Image</Label>
            <div className="group relative mt-2 flex h-48 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-100 dark:border-zinc-700 dark:bg-zinc-800">
              {page.banner ? (
                <img src={page.banner} className="h-full w-full object-cover" alt="Banner" />
              ) : (
                <div className="flex flex-col items-center text-gray-400 dark:text-gray-500">
                  <ImageIcon className="mb-2 h-8 w-8" />
                  <span>No cover image</span>
                </div>
              )}

              {/* Hover Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                <label className="cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                  Change Cover
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) =>
                      e.target.files?.[0] && handleFileSelect(e.target.files[0], "banner")
                    }
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Avatar */}
          <div>
            <Label>Logo / Profile Image</Label>
            <div className="mt-2 flex items-center gap-6">
              <div className="group relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-100 dark:border-zinc-700 dark:bg-zinc-800">
                {page.avatar ? (
                  <img src={page.avatar} className="h-full w-full object-cover" alt="Logo" />
                ) : (
                  <span className="text-xl font-bold text-gray-400">{page.name?.[0]}</span>
                )}

                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <label className="cursor-pointer rounded-full bg-white/20 p-2 text-white transition-colors hover:bg-white/40">
                    <Camera className="h-5 w-5" />
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) =>
                        e.target.files?.[0] && handleFileSelect(e.target.files[0], "avatar")
                      }
                    />
                  </label>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                <p>Recommended: Square image, at least 400x400px.</p>
                <p>JPG, PNG or GIF.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b bg-gray-50 p-4 font-semibold text-gray-800 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-gray-100">
          Page Details
        </div>
        <div className="space-y-4 p-6">
          <div>
            <Label>Business Name</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label>Bio / Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-1.5 min-h-[120px]"
              placeholder="Tell people what your business is about..."
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={handleSave} disabled={isUpdating}>
              {isUpdating ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm dark:border-red-900/50 dark:bg-zinc-900">
        <div className="border-b border-red-100 bg-red-50 p-4 font-semibold text-red-800 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-200">
          Danger Zone
        </div>
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-gray-100">
              Delete this business page
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Once you delete a business page, there is no going back. Please be certain.
            </p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete Business</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your business page and
                  remove all associated data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deletePage(page.slug)}
                  className="bg-red-600 hover:bg-red-700"
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete Business"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}

function PostsTab({ page }: { page: any }) {
  const { data, isLoading } = useGetPagePosts(page.slug);
  const posts = data?.pages.flatMap((p: any) => p.data || []) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">Business Posts</h3>
        <Button disabled={true} title="Coming Soon">
          Create Post
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <Loader className="animate-spin text-gray-400" />
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed bg-white p-12 text-center text-gray-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-400">
          <p>No posts yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post: any) => (
            <div
              key={post._id}
              className="rounded-xl border bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-gray-800 dark:text-gray-200">{post.content}</p>
              <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                {new Date(post.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AnalyticsTab({
  page,
  listings,
  onOpenPricing,
}: {
  page: any;
  listings: any[];
  onOpenPricing: () => void;
}) {
  const plan = page.subscription?.status || "free";
  const isPremium = plan === "premium";
  const isStandardOrHigher = plan === "standard" || plan === "premium";

  const totalViews = listings.reduce((acc, item) => acc + (item.analytics?.viewCount || 0), 0);
  const totalClicks = listings.reduce(
    (acc, item) =>
      acc + (item.analytics?.contactClickCount || 0) + (item.analytics?.whatsappClickCount || 0),
    0,
  );

  // Calculate Real Location Stats
  const locationStats: Record<string, number> = {};
  listings.forEach((item) => {
    const locs = item.analytics?.locations || {};
    // Handle both Map (object) and potential lack of it
    if (locs && typeof locs === "object") {
      Object.entries(locs).forEach(([city, count]) => {
        locationStats[city] = (locationStats[city] || 0) + (Number(count) || 0);
      });
    }
  });

  const totalLocationCounts = Object.values(locationStats).reduce((a, b) => a + b, 0);
  const locationData = Object.entries(locationStats)
    .map(([city, count]) => ({
      city,
      count,
      percentage: totalLocationCounts ? Math.round((count / totalLocationCounts) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Basic Analytics (All Plans) */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300">
            <TrendingUp className="h-4 w-4" /> Total Page Views
          </h3>
          <div className="text-4xl font-bold text-gray-900 dark:text-white">{totalViews}</div>
          <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">Real-time data</div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300">
            <Package className="h-4 w-4" /> Product Clicks
          </h3>
          <div className="text-4xl font-bold text-gray-900 dark:text-white">{totalClicks}</div>
          <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">Global clicks</div>
        </div>

        {/* Premium Analytics (Gated) */}
        <div
          className={cn(
            "relative overflow-hidden rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900",
            !isStandardOrHigher && "opacity-75",
          )}
        >
          {!isStandardOrHigher && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/60 backdrop-blur-[2px] dark:bg-black/60">
              <Lock className="mb-2 h-8 w-8 text-gray-400" />
              <p className="font-medium text-gray-900 dark:text-white">Visitor Insights</p>
              <p className="mb-3 text-xs text-gray-500">Upgrade to Standard</p>
            </div>
          )}
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300">
            <BarChart3 className="h-4 w-4" /> Visitor Locations
          </h3>
          <div className="mt-4 space-y-3">
            {locationData.length > 0 ? (
              locationData.map((data) => (
                <div key={data.city} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span
                      className="max-w-[120px] truncate text-gray-600 dark:text-gray-400"
                      title={data.city}
                    >
                      {data.city}
                    </span>{" "}
                    <span className="font-bold">{data.percentage}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-zinc-700">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${data.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-4 text-center text-sm text-gray-400">
                No location data available yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Advanced Chart (Premium Only) */}
      {!isPremium && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-8 text-center dark:border-blue-900/50 dark:bg-blue-900/10">
          <Crown className="mx-auto mb-4 h-12 w-12 text-blue-600 dark:text-blue-400" />
          <h3 className="text-lg font-bold text-blue-900 dark:text-blue-200">
            Unlock Advanced Analytics
          </h3>
          <p className="mx-auto mb-6 mt-2 max-w-md text-blue-700 dark:text-blue-300">
            Gain deep insights into your customer behavior, peak traffic times, and conversion rates
            with our Premium plan.
          </p>
          <DialogTrigger asChild>
            <Button
              variant="default"
              className="bg-blue-600 hover:bg-blue-700"
              onClick={onOpenPricing}
            >
              View Plans
            </Button>
          </DialogTrigger>
        </div>
      )}
    </div>
  );
}

// Helper for DialogTrigger above (mocked/simplified since passing props deeply is verbose)
const DialogTrigger = ({ children, asChild }: any) => <>{children}</>;

export default function BusinessDashboardPage() {
  const params = useParams();
  const pageId = params.pageId as string;
  const axios = useAuthAxios();
  const [isPricingOpen, setIsPricingOpen] = useState(false);

  // Fetch Page Info
  const { data: pagesData, isLoading: isLoadingPage } = useQuery({
    queryKey: ["myPages"],
    queryFn: async () => getMyPages(axios),
  });

  const page = pagesData?.data?.find((p: any) => p._id === pageId);

  // Fetch Page Listings
  const {
    data: listingsData,
    isLoading: isLoadingListings,
    fetchNextPage,
    hasNextPage,
  } = useGetPageListings(pageId);

  if (isLoadingPage) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-bold">Business Page Not Found</h2>
        <p className="text-gray-500">The page you are looking for does not exist.</p>
        <Button className="mt-4" onClick={() => (window.location.href = "/profile")}>
          Go Back
        </Button>
      </div>
    );
  }

  // --- Stats Logic ---
  const getLimit = (status: string) => {
    switch (status) {
      case "basic":
        return 6;
      case "standard":
        return 12;
      case "premium":
        return Infinity;
      default:
        return 3; // Free
    }
  };
  const limit = getLimit(page.subscription?.status);
  const limitDisplay = limit === Infinity ? "Unlimited" : limit;
  // Calculate usage from actual listings count (fetched from our new query)
  const allListings = listingsData?.pages.flatMap((p) => p.items) || [];
  const usage = allListings.length;
  const usagePercent = limit === Infinity ? 0 : (usage / limit) * 100;

  return (
    <div className="container mx-auto max-w-6xl space-y-8 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 border-b pb-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white bg-gray-100 shadow-sm dark:border-zinc-800 dark:bg-zinc-800">
            {page.avatar ? (
              <img src={page.avatar} alt={page.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xl font-bold text-gray-400">
                {page.name?.[0]}
              </div>
            )}
          </div>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white md:text-3xl">
              {page.name}
              {page.isVerified && <BadgeCheck className="h-6 w-6 text-blue-500" />}
            </h1>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Store className="h-4 w-4" /> Business Dashboard
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/profile/${page.slug}`}>
              View Public Page <ExternalLink className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild>
            <Link href="/marketplace/add-listings" className="text-white">
              <Plus className="mr-2 h-4 w-4" /> Create Listing
            </Link>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="listings">Listings ({usage})</TabsTrigger>
          <TabsTrigger value="analytics" className="hidden sm:flex">
            Analytics
          </TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* --- Overview Tab --- */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Plan Card */}
            <div className="group relative overflow-hidden rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm transition-all hover:shadow-md dark:border-blue-900/50 dark:from-blue-900/20 dark:to-zinc-900">
              <div className="absolute right-0 top-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
                <Crown className="h-32 w-32 -translate-y-4 translate-x-4 -rotate-12 transform text-blue-600" />
              </div>
              <div className="relative z-10">
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-200">
                  <Crown className="h-4 w-4" /> Current Plan
                </h3>
                <div className="mb-1 text-4xl font-bold capitalize text-blue-700 dark:text-blue-400">
                  {page.subscription?.status || "Free"}
                </div>
                <p className="mb-6 text-sm text-blue-600 dark:text-blue-400">
                  {page.subscription?.status === "premium"
                    ? "Max power unlocked!"
                    : "Upgrade to unlock more."}
                </p>
                {page.subscription?.status !== "premium" && (
                  <Button
                    variant="default"
                    className="w-full bg-blue-600 shadow-md hover:bg-blue-700"
                    onClick={() => setIsPricingOpen(true)}
                  >
                    Upgrade Plan
                  </Button>
                )}
              </div>
            </div>

            {/* Usage Card */}
            <div className="flex flex-col justify-between rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div>
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300">
                  <Package className="h-4 w-4" /> Listings Usage
                </h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-gray-900 dark:text-white">{usage}</span>
                  <span className="text-lg text-gray-500 dark:text-gray-400">/ {limitDisplay}</span>
                </div>
                {limit !== Infinity && (
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800">
                    <div
                      className={cn(
                        "h-full transition-all duration-500",
                        usagePercent > 90 ? "bg-red-500" : "bg-green-500",
                      )}
                      style={{ width: `${Math.min(usagePercent, 100)}%` }}
                    />
                  </div>
                )}
              </div>
              <p className="mt-4 text-xs text-gray-400">Active marketplace listings.</p>
            </div>

            {/* Analytics Mock */}
            <div className="flex flex-col justify-between rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div>
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300">
                  <TrendingUp className="h-4 w-4" /> Total Views
                </h3>
                <div className="text-4xl font-bold text-gray-900 dark:text-white">0</div>
              </div>
              <div className="mt-4 flex w-fit items-center rounded-md bg-gray-50 px-2 py-1 text-sm font-medium text-gray-600 dark:bg-zinc-800 dark:text-gray-400">
                <TrendingUp className="mr-1 h-3 w-3" /> No data available
              </div>
            </div>
          </div>
        </TabsContent>

        {/* --- Listings Tab --- */}
        <TabsContent value="listings">
          <div className="overflow-hidden rounded-xl border bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b bg-gray-50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-800/50">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Your Listings</h3>
            </div>

            {isLoadingListings ? (
              <div className="flex justify-center p-12">
                <Loader2 className="animate-spin text-gray-400" />
              </div>
            ) : allListings.length === 0 ? (
              <div className="flex flex-col items-center p-12 text-center text-gray-500">
                <Package className="mb-4 h-12 w-12 text-gray-300" />
                <p>No listings found for this page.</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => (window.location.href = "/marketplace/add-listings")}
                >
                  Create your first listing
                </Button>
              </div>
            ) : (
              <div className="divide-y">
                {allListings.map((item: any) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-zinc-800/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-gray-100 dark:border-zinc-700 dark:bg-zinc-800">
                        {item.attachments?.[0]?.url && (
                          <img
                            src={item.attachments[0].url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                        {item.isFeatured && (
                          <div
                            className="absolute right-1 top-1 rounded-full bg-yellow-400 p-0.5 text-white shadow-sm"
                            title="Featured Listing"
                          >
                            <Star className="h-3 w-3 fill-current" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="line-clamp-1 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                          {item.title}
                          {item.isFeatured && (
                            <span className="rounded border border-yellow-200 bg-yellow-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-yellow-600">
                              Featured
                            </span>
                          )}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {item.currency} {item.price}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-zinc-800 dark:text-gray-300">
                            {item.marketplaceCategoryId?.name}
                          </span>
                        </div>

                        {/* Per-Item Analytics (Gated) */}
                        <div className="mt-2 flex items-center gap-3 text-xs">
                          {page.subscription?.status === "standard" ||
                          page.subscription?.status === "premium" ? (
                            <>
                              <span className="flex items-center text-gray-500" title="Views">
                                <Eye className="mr-1 h-3 w-3" /> {item.analytics?.viewCount || 0}
                              </span>
                              <span className="flex items-center text-gray-500" title="Clicks">
                                <MousePointerClick className="mr-1 h-3 w-3" />{" "}
                                {(item.analytics?.contactClickCount || 0) +
                                  (item.analytics?.whatsappClickCount || 0)}
                              </span>
                            </>
                          ) : (
                            <span className="flex items-center text-gray-400">
                              <Lock className="mr-1 h-3 w-3" />{" "}
                              <span className="hidden sm:inline">Stats locked</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-gray-400 hover:text-blue-600"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-gray-400 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hasNextPage && (
              <div className="border-t p-4 text-center">
                <Button variant="ghost" onClick={() => fetchNextPage()}>
                  Load More
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        {/* --- Analytics Tab --- */}
        <TabsContent value="analytics">
          <AnalyticsTab
            page={page}
            listings={allListings}
            onOpenPricing={() => setIsPricingOpen(true)}
          />
        </TabsContent>

        {/* --- Posts Tab --- */}
        <TabsContent value="posts">
          <PostsTab page={page} />
        </TabsContent>

        {/* --- Settings Tab --- */}
        <TabsContent value="settings">
          <SettingsTab page={page} />
        </TabsContent>
      </Tabs>

      <SubscriptionPricingModal
        open={isPricingOpen}
        onOpenChange={setIsPricingOpen}
        currentPlan={page.subscription?.status || "free"}
        pageId={page._id}
      />
    </div>
  );
}
