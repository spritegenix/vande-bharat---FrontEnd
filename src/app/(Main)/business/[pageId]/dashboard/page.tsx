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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubscriptionPricingModal } from "@/components/marketplace/SubscriptionPricingModal";
import { getMyPages } from "@/queries/user/user.api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetPageListings } from "@/queries/marketplace/queries";
import { useUpdatePage } from "@/queries/page/page.mutations";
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
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b bg-gray-50 p-4 font-semibold text-gray-800">Branding</div>
        <div className="space-y-6 p-6">
          {/* Banner */}
          <div>
            <Label>Cover Image</Label>
            <div className="group relative mt-2 flex h-48 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-100">
              {page.banner ? (
                <img src={page.banner} className="h-full w-full object-cover" alt="Banner" />
              ) : (
                <div className="flex flex-col items-center text-gray-400">
                  <ImageIcon className="mb-2 h-8 w-8" />
                  <span>No cover image</span>
                </div>
              )}

              {/* Hover Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                <label className="cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100">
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
              <div className="group relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-100">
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
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b bg-gray-50 p-4 font-semibold text-gray-800">Page Details</div>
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
    </div>
  );
}

function PostsTab({ page }: { page: any }) {
  const { data, isLoading } = useGetPagePosts(page.slug);
  const posts = data?.pages.flatMap((p: any) => p.data || []) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm">
        <h3 className="font-semibold text-gray-800">Business Posts</h3>
        <Button disabled={true} title="Coming Soon">
          Create Post
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <Loader className="animate-spin text-gray-400" />
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed bg-white p-12 text-center text-gray-500">
          <p>No posts yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post: any) => (
            <div key={post._id} className="rounded-xl border bg-white p-4 shadow-sm">
              <p className="text-gray-800">{post.content}</p>
              <div className="mt-2 text-xs text-gray-400">
                {new Date(post.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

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
  const limit = getLimit(page.subscriptionStatus);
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
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white bg-gray-100 shadow-sm">
            {page.avatar ? (
              <img src={page.avatar} alt={page.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xl font-bold text-gray-400">
                {page.name?.[0]}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              {page.name}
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
            <Link href="/marketplace/add-listings">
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
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* --- Overview Tab --- */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Plan Card */}
            <div className="group relative overflow-hidden rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm transition-all hover:shadow-md">
              <div className="absolute right-0 top-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
                <Crown className="h-32 w-32 -translate-y-4 translate-x-4 -rotate-12 transform text-blue-600" />
              </div>
              <div className="relative z-10">
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-blue-900">
                  <Crown className="h-4 w-4" /> Current Plan
                </h3>
                <div className="mb-1 text-4xl font-bold capitalize text-blue-700">
                  {page.subscriptionStatus || "Free"}
                </div>
                <p className="mb-6 text-sm text-blue-600">
                  {page.subscriptionStatus === "premium"
                    ? "Max power unlocked!"
                    : "Upgrade to unlock more."}
                </p>
                <Button
                  variant="default"
                  className="w-full bg-blue-600 shadow-md hover:bg-blue-700"
                  onClick={() => setIsPricingOpen(true)}
                >
                  Upgrade Plan
                </Button>
              </div>
            </div>

            {/* Usage Card */}
            <div className="flex flex-col justify-between rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div>
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-700">
                  <Package className="h-4 w-4" /> Listings Usage
                </h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-gray-900">{usage}</span>
                  <span className="text-lg text-gray-500">/ {limitDisplay}</span>
                </div>
                {limit !== Infinity && (
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-100">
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
            <div className="flex flex-col justify-between rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div>
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-700">
                  <TrendingUp className="h-4 w-4" /> Total Views
                </h3>
                <div className="text-4xl font-bold text-gray-900">0</div>
              </div>
              <div className="mt-4 flex w-fit items-center rounded-md bg-green-50 px-2 py-1 text-sm font-medium text-green-600">
                <TrendingUp className="mr-1 h-3 w-3" /> +0% this month
              </div>
            </div>
          </div>
        </TabsContent>

        {/* --- Listings Tab --- */}
        <TabsContent value="listings">
          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="flex items-center justify-between border-b bg-gray-50 px-6 py-4">
              <h3 className="font-semibold text-gray-800">Your Listings</h3>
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
                    className="flex items-center justify-between p-4 transition-colors hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-gray-100">
                        {item.attachments?.[0]?.url && (
                          <img
                            src={item.attachments[0].url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <h4 className="line-clamp-1 font-semibold text-gray-900">{item.title}</h4>
                        <p className="text-sm text-gray-500">
                          {item.currency} {item.price}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                            {item.marketplaceCategoryId?.name}
                          </span>
                          {/* <span className="text-xs text-gray-400 flex items-center"><Eye className="w-3 h-3 mr-1"/> 0 views</span> */}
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
        currentPlan={page.subscriptionStatus || "free"}
      />
    </div>
  );
}
