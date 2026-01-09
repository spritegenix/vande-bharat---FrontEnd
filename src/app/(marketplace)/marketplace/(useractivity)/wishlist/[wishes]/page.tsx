"use client";
import React from "react";
import { useParams } from "next/navigation";
import { useGetMarketplaceItem } from "@/queries/marketplace/queries";
import ProductImageGallery from "@/components/marketplace/ProductImageGallery";
import {
  useAddItemToWishlist,
  useRemoveItemFromWishlist,
} from "@/queries/wishlist/wishlist.mutation";
import { useGetWishlist } from "@/queries/wishlist/wishlist.queries";
import { BadgeCheck, Heart, ShieldAlert, MessageSquareText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberComma } from "@/utils/NumberComma";
import { formatPublishedDate } from "@/utils/dateSorter";
import Link from "next/link";
import ReportModal from "@/components/reports/ReportModal";
import { useRouter } from "next/navigation";
import { useStartChat } from "@/queries/chat/chat.queries";
import { useState } from "react";
import UserAvatar from "@/components/common/UserAvatar";

export default function Page() {
  const router = useRouter();
  const params = useParams();
  const itemSlug = params.wishes as string;

  const { data: marketplaceItem, isLoading } = useGetMarketplaceItem(itemSlug);
  const { data: wishlistData } = useGetWishlist();
  const { mutate: addItemToWishlist } = useAddItemToWishlist();
  const { mutate: removeItemFromWishlist } = useRemoveItemFromWishlist();
  const { mutate: startChat, isPending: isStartingChat } = useStartChat();

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedImageState, setSelectedImageState] = useState<string | null>(null);

  const flattenedWishlistItems = wishlistData?.pages.flatMap((page) => page.items) || [];
  const isWishlisted = flattenedWishlistItems.some(
    (item: any) => item.marketplaceItemId._id === marketplaceItem?._id,
  );

  if (isLoading) {
    return <div className="p-6 text-center">Loading...</div>;
  }
  console.log("marketplaceItem", marketplaceItem);
  if (!marketplaceItem) {
    return <div className="p-6 text-center">Item not found.</div>;
  }

  const imageUrls = marketplaceItem.attachments.map((attachment: any) => attachment.url);
  const selectedImageUrl = selectedImageState || imageUrls[0];

  return (
    <section id="product-detail" className="mb-12">
      <div className="p-6">
        <div className="grid-cols-2 gap-8 md:grid">
          <ProductImageGallery
            images={imageUrls}
            selectedImage={selectedImageUrl}
            setSelectedImage={setSelectedImageState}
            isEditing={false}
            handleRemoveImage={() => {}}
            handleAddNewImage={() => {}}
          />

          <div>
            <h1 className="mb-4 text-3xl dark:text-white">{marketplaceItem.title}</h1>

            <div className="mb-4 flex items-center">
              <span className="text-3xl dark:text-white">
                ₹{NumberComma(marketplaceItem.price)}
              </span>
              <span className="ml-4 text-sm text-neutral-500">
                {formatPublishedDate(marketplaceItem.createdAt)}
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
                onClick={() => {
                  if (marketplaceItem.phoneNumber) {
                    window.open(
                      `https://wa.me/${marketplaceItem.phoneNumber}?text=Hi, I want to inquire about ${marketplaceItem.title}`,
                      "_blank",
                    );
                  } else {
                    alert("Seller phone number not available");
                  }
                }}
              >
                Chat on WhatsApp
              </Button>

              <Button
                className="flex-1"
                variant="outline"
                onClick={() => {
                  if (isWishlisted) {
                    removeItemFromWishlist(marketplaceItem._id);
                  } else {
                    addItemToWishlist(marketplaceItem._id);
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
                <span className="text-sm text-neutral-500">{marketplaceItem.condition}</span>
              </div>
              <div className="flex items-center">
                <span className="w-24 text-sm text-neutral-400">Location:</span>
                <span className="text-sm text-neutral-500">{marketplaceItem.location}</span>
              </div>
              <div className="flex items-center">
                <span className="w-24 text-sm text-neutral-400">Category:</span>
                <span className="text-sm text-neutral-500">
                  {marketplaceItem.marketplaceCategoryId?.name}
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
                {marketplaceItem.description}
              </p>
            </div>

            <h3 className="mb-3 text-lg dark:text-white">Seller Details</h3>
            <div className="mb-6 flex items-center">
              <UserAvatar avatar={marketplaceItem?.sellerPage?.avatar} className="mr-4 h-12 w-12" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold dark:text-white">
                    {marketplaceItem?.sellerPage?.name || "Unknown Seller"}
                  </h4>
                  {marketplaceItem?.sellerPage?.isVerified && (
                    <span className="flex items-center rounded-full">
                      <BadgeCheck className="h-6 w-6 text-blue-500" />
                    </span>
                  )}
                </div>

                {marketplaceItem?.sellerPage?.slug && (
                  <Link
                    href={`/profile/${marketplaceItem.sellerPage.slug}`}
                    className="text-xs text-blue-500 hover:underline"
                  >
                    View Business Page
                  </Link>
                )}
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
