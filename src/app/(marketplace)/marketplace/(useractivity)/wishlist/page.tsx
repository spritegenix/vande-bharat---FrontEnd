"use client";
import { useGetWishlist } from "@/queries/wishlist/wishlist.queries";
import { useRemoveItemFromWishlist } from "@/queries/wishlist/wishlist.mutation";
import { Heart } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useRef } from "react";
import { NumberComma } from "@/utils/NumberComma";

import { MoreVertical, ShieldAlert } from "lucide-react";
import ReportModal from "@/components/reports/ReportModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

const MarketplaceItemSkeleton = () => (
  <div className="product-card duration-600 animate-none cursor-pointer overflow-hidden rounded-xl bg-white shadow-sm transition-all hover:shadow-lg dark:border dark:border-zinc-800 dark:bg-zinc-900">
    <div className="relative">
      <div className="h-48 w-full bg-gray-200 dark:bg-zinc-800"></div>
      <div className="absolute right-3 top-3 h-9 w-9 rounded-full bg-gray-300 p-2 shadow-md dark:bg-zinc-700"></div>
    </div>
    <div className="flex flex-col p-4">
      <div className="mb-2 h-5 w-3/4 rounded-md bg-gray-200 dark:bg-zinc-800"></div>
      <div className="mb-3 h-4 w-full rounded-md bg-gray-200 dark:bg-zinc-800"></div>
      <div className="mb-3 h-4 w-2/3 rounded-md bg-gray-200 dark:bg-zinc-800"></div>
      <div className="flex items-center justify-between">
        <div className="h-6 w-1/4 rounded-md bg-gray-200 dark:bg-zinc-800"></div>
      </div>
    </div>
  </div>
);

export default function Page() {
  const {
    data: wishlistData,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetWishlist();
  const { mutate: removeItemFromWishlist } = useRemoveItemFromWishlist();

  const [reportItem, setReportItem] = useState<any | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const wishlistItems = wishlistData?.pages.flatMap((page) => page.items) || [];
  const lastItemRef = useRef(null);

  useEffect(() => {
    if (isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 1.0 },
    );

    if (lastItemRef.current) {
      observer.observe(lastItemRef.current);
    }

    return () => {
      if (lastItemRef.current) {
        observer.unobserve(lastItemRef.current);
      }
    };
  }, [lastItemRef, hasNextPage, isFetchingNextPage, fetchNextPage, isLoading]);

  return (
    <div id="main-container" className="flex">
      <main id="main-content" className="flex-1">
        <div id="marketplace-header" className="border-b p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold dark:text-white">My Wishlist</h1>
          </div>
        </div>

        <div id="products-grid" className="p-6">
          {wishlistItems.length === 0 && !isLoading && (
            <div className="col-span-full flex h-64 items-center justify-center">
              <p className="text-lg text-gray-500 dark:text-gray-400">No items in wishlist.</p>
            </div>
          )}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {wishlistItems?.map((item: any, index: number) => {
              const product = item?.marketplaceItemId;
              if (!product) return null;

              return (
                <Link
                  href={`/marketplace/wishlist/${product.slug}`}
                  key={item._id}
                  ref={index === wishlistItems.length - 1 ? lastItemRef : null}
                >
                  <div className="product-card cursor-pointer overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-200 hover:shadow-lg dark:border dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="relative">
                      <img
                        className="h-48 w-full object-cover"
                        src={product.attachments?.[0]?.url}
                        alt={product.title}
                      />
                      <div className="absolute left-2 top-2 flex flex-col gap-1">
                        {product.isInOffer && (
                          <span className="rounded bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                            Offer
                          </span>
                        )}
                        {(product.isPromoted || product.isFeatured) && (
                          <span className="rounded bg-yellow-400 px-2 py-0.5 text-xs font-bold text-yellow-900 shadow-sm">
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="absolute right-3 top-3 flex items-center gap-2">
                        <button
                          className="rounded-full bg-white p-2 shadow-md transition-colors hover:bg-gray-100 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                          onClick={(e) => {
                            e.preventDefault();
                            removeItemFromWishlist(product._id);
                          }}
                        >
                          <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                        </button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              className="rounded-full bg-white p-2 shadow-md transition-colors hover:bg-gray-100 focus:outline-none dark:bg-zinc-800 dark:hover:bg-zinc-700"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <MoreVertical className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            onClick={(e) => e.stopPropagation()}
                            className="dark:border-zinc-800 dark:bg-zinc-900"
                          >
                            <DropdownMenuItem
                              className="cursor-pointer text-red-600 focus:text-red-600"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setReportItem(product);
                                setIsReportModalOpen(true);
                              }}
                            >
                              <ShieldAlert className="mr-2 h-4 w-4" />
                              Report Product
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    <div className="flex flex-col p-4">
                      <h3 className="mb-2 font-semibold text-gray-900 dark:text-gray-100">
                        {product.title}
                      </h3>
                      <p className="mb-3 line-clamp-2 break-words text-sm text-gray-600 dark:text-gray-400">
                        {product.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-primary dark:text-primary">
                          {product.currency} {NumberComma(product.price || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            {(isLoading || isFetchingNextPage) &&
              Array.from({ length: 8 }).map((_, index) => <MarketplaceItemSkeleton key={index} />)}
          </div>
        </div>
      </main>

      {reportItem && (
        <ReportModal
          isOpen={isReportModalOpen}
          onClose={() => {
            setIsReportModalOpen(false);
            setReportItem(null);
          }}
          targetType="Marketplace"
          targetId={reportItem._id}
        />
      )}
    </div>
  );
}
