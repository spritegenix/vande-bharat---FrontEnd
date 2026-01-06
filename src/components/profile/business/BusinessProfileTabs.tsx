import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetPageListings } from "@/queries/marketplace/queries";
import { useGetPagePosts } from "@/queries/page/page.queries";
import ProductCard from "@/components/marketplace/ProductCard";
import FeedsSection from "@/components/FeedsSection";
import ProfileSkeleton from "@/components/skeletons/ProfileSkeleton";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BusinessProfileTabsProps {
  page: any;
}

export default function BusinessProfileTabs({ page }: BusinessProfileTabsProps) {
  const [activeTab, setActiveTab] = useState("shop");

  // Shop Query
  const {
    data: shopData,
    isLoading: isShopLoading,
    fetchNextPage: fetchNextShop,
    hasNextPage: hasNextShop,
    isFetchingNextPage: isFetchingNextShop,
  } = useGetPageListings(page._id);

  // Posts Query
  const {
    data: postsData,
    isLoading: isPostsLoading,
    fetchNextPage: fetchNextPosts,
    hasNextPage: hasNextPosts,
    isFetchingNextPage: isFetchingNextPosts,
  } = useGetPagePosts(page.slug);

  // Ensure we access the correct data property from the paginated response
  const products = shopData?.pages.flatMap((page: any) => page.data || page.items || []) || [];
  const posts = postsData?.pages.flatMap((page: any) => page.data || page.posts || []) || [];

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8 border-t pt-6">
      <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b bg-transparent p-0">
        <TabsTrigger
          value="shop"
          className="rounded-none border-b-2 border-transparent px-4 py-2 text-base font-medium data-[state=active]:border-primary data-[state=active]:text-primary"
        >
          Shop
        </TabsTrigger>
        <TabsTrigger
          value="posts"
          className="rounded-none border-b-2 border-transparent px-4 py-2 text-base font-medium data-[state=active]:border-primary data-[state=active]:text-primary"
        >
          Posts
        </TabsTrigger>
        <TabsTrigger
          value="about"
          className="rounded-none border-b-2 border-transparent px-4 py-2 text-base font-medium data-[state=active]:border-primary data-[state=active]:text-primary"
        >
          About
        </TabsTrigger>
      </TabsList>

      <div className="mt-6">
        <TabsContent value="shop">
          {isShopLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 animate-pulse rounded-lg bg-gray-100"></div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product: any) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-gray-500">No products listed yet.</p>
          )}

          {hasNextShop && (
            <div className="mt-6 flex justify-center">
              <Button variant="ghost" onClick={() => fetchNextShop()} disabled={isFetchingNextShop}>
                {isFetchingNextShop ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  "Load More"
                )}
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="posts">
          <FeedsSection
            posts={posts}
            isLoading={isPostsLoading}
            hasNextPage={hasNextPosts}
            fetchNextPage={fetchNextPosts}
            isFetchingNextPage={isFetchingNextPosts}
            isError={false}
            slug={page.slug}
          />
        </TabsContent>

        <TabsContent value="about">
          <div className="max-w-2xl rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-xl font-semibold">About {page.name}</h3>
            <p className="whitespace-pre-wrap leading-relaxed text-gray-700">
              {page.description || "No description provided."}
            </p>

            {/* Future: Add Contact Info, Address, Map here */}
          </div>
        </TabsContent>
      </div>
    </Tabs>
  );
}
