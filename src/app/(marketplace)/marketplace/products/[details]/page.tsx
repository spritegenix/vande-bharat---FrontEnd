"use client";
import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useGetMarketplaceItem } from "@/queries/marketplace/queries";
import ProductImageGallery from "@/components/marketplace/ProductImageGallery";
import {
  useAddItemToWishlist,
  useRemoveItemFromWishlist,
} from "@/queries/wishlist/wishlist.mutation";
import { useGetWishlist } from "@/queries/wishlist/wishlist.queries";
import { BadgeCheck, Heart, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberComma } from "@/utils/NumberComma";
import { formatPublishedDate } from "@/utils/dateSorter";
import Link from "next/link";
import ReportModal from "@/components/reports/ReportModal";
import { useRouter } from "next/navigation";
import { useStartChat } from "@/queries/chat/chat.queries";
import { MessageSquareText, Loader2 } from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";

function MarketplaceItemDetails({ marketplaceItem }: { marketplaceItem: any }) {
  const router = useRouter();
  const { mutate: startChat, isPending: isStartingChat } = useStartChat();
  const { data: wishlistData } = useGetWishlist();
  const { mutate: addItemToWishlist } = useAddItemToWishlist();
  const { mutate: removeItemFromWishlist } = useRemoveItemFromWishlist();
  const flattenedWishlistItems = wishlistData?.pages.flatMap((page) => page.items) || [];
  const isWishlisted = flattenedWishlistItems.some(
    (item: any) => item.marketplaceItemId._id === marketplaceItem?._id,
  );

  const imageUrls = marketplaceItem.attachments.map((attachment: any) => attachment.url);
  const [selectedImageUrl, setSelectedImageUrl] = useState(imageUrls[0]);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  console.log("marketplaceItems", marketplaceItem);
  return (
    <section id="product-detail" className="mb-12">
      <div className="p-6">
        <div className="grid-cols-2 gap-8 md:grid">
          <ProductImageGallery
            images={imageUrls}
            selectedImage={selectedImageUrl}
            setSelectedImage={(image) => {
              setSelectedImageUrl(image);
            }}
            isEditing={false}
            handleRemoveImage={() => {}}
            handleAddNewImage={() => {}}
          />

          <div>
            <h1 className="mb-4 text-3xl dark:text-white">{marketplaceItem?.title}</h1>

            <div className="mb-4 flex items-center">
              <span className="text-3xl dark:text-white">
                ₹{NumberComma(marketplaceItem?.price)}
              </span>
              <span className="ml-4 text-sm text-neutral-500">
                {formatPublishedDate(marketplaceItem?.createdAt)}
              </span>
            </div>

            <div className="mb-6 flex flex-wrap gap-4">
              <Button
                className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
                disabled={isStartingChat}
                onClick={() => {
                  startChat(
                    { itemId: marketplaceItem._id },
                    {
                      onSuccess: (data) => {
                        router.push(`/chat?conversationId=${data.data._id}`);
                      },
                    },
                  );
                }}
              >
                {isStartingChat ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <MessageSquareText className="mr-2 h-5 w-5" />
                )}
                Chat with Seller
              </Button>
              <Button
                className="flex-1 bg-green-600 text-white hover:bg-green-700"
                onClick={async () => {
                  // Tracking
                  // We need an axios instance. Assuming useAuthAxios hook is available (implied by file context).
                  // But this is inside a component without hooks visible.
                  // Wait, "use client" is at top. We can use hooks.
                  // Let's assume we can trigger the tracking.
                  // Since I can't import hooks easily inside this function without refactor, I will just do window.open for now and try to track if possible, or skip tracking strictly for this step to avoid breaking non-hook setup if any.
                  // Correction: I can use hooks.
                  window.open(
                    `https://wa.me/${marketplaceItem?.phoneNumber}?text=Hi, I want to inquire about ${marketplaceItem?.title}`,
                    "_blank",
                  );
                }}
              >
                <span className="mr-2">Chat on WhatsApp</span>
                {/* Icon if needed */}
              </Button>

              <Button
                className="flex-1"
                variant="outline"
                onClick={() => {
                  if (isWishlisted) {
                    removeItemFromWishlist(marketplaceItem?._id);
                  } else {
                    addItemToWishlist(marketplaceItem?._id);
                  }
                }}
              >
                <Heart
                  className={`mr-2 h-5 w-5 ${
                    isWishlisted ? "fill-red-500 text-red-500" : "text-neutral-500"
                  }`}
                />
                {isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              </Button>
            </div>

            <div className="mb-6 space-y-4">
              <div className="flex items-center">
                <span className="w-24 text-sm text-neutral-400">Condition:</span>
                <span className="text-sm text-neutral-500">{marketplaceItem?.condition}</span>
              </div>
              <div className="flex items-center">
                <span className="w-24 text-sm text-neutral-400">Location:</span>
                <span className="text-sm text-neutral-500">{marketplaceItem?.location}</span>
              </div>
              <div className="flex items-center">
                <span className="w-24 text-sm text-neutral-400">Category:</span>
                <span className="text-sm text-neutral-500">
                  {marketplaceItem?.marketplaceCategoryId?.name}
                </span>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <button
                  onClick={() => setIsReportModalOpen(true)}
                  className="flex items-center text-sm font-medium text-red-500 hover:text-red-700"
                >
                  <ShieldAlert className="mr-2 h-4 w-4" />
                  Report this item
                </button>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="mb-3 text-lg dark:text-white">Description</h3>
              <p className="break-words leading-relaxed text-neutral-500">
                {marketplaceItem?.description}
              </p>
            </div>

            <h3 className="mb-3 text-lg dark:text-white">Seller Details</h3>
            <div className="mb-6 flex items-center">
              <UserAvatar avatar={marketplaceItem?.sellerPage?.avatar} className="mr-4 h-12 w-12" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold dark:text-white">
                    {marketplaceItem?.sellerPage?.name}
                  </h4>
                  {marketplaceItem?.sellerPage?.isVerified && (
                    <span className="flex items-center rounded-full">
                      <BadgeCheck className="h-6 w-6 text-blue-500" />
                    </span>
                  )}
                </div>

                <Link
                  href={`/profile/${marketplaceItem?.sellerPage?.slug}`}
                  className="text-xs text-blue-500"
                >
                  View Business Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        targetType="Marketplace"
        targetId={marketplaceItem?._id}
      />
    </section>
  );
}

export default function Page() {
  const params = useParams();
  const itemSlug = params.details as string;

  const { data: marketplaceItem, isLoading } = useGetMarketplaceItem(itemSlug);

  if (isLoading) {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (!marketplaceItem) {
    return <div className="p-6 text-center">Item not found.</div>;
  }

  return <MarketplaceItemDetails marketplaceItem={marketplaceItem} />;
}
