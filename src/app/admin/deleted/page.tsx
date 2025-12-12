"use client";
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { RefreshCcw, UserX } from "lucide-react";
import {
  useAdminDeletedPosts,
  useAdminDeletedCommunities,
  useAdminBannedUsers,
  useAdminDeletedMarketplaceItems,
} from "@/queries/admin/admin.queries";
import {
  useRestorePostMutation,
  useRestoreCommunityMutation,
  useToggleUserBlockMutation,
  useRestoreMarketplaceItemMutation,
} from "@/queries/admin/admin.mutation";

export default function DeletedContentPage() {
  const [activeTab, setActiveTab] = useState("posts");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Deleted Content & Banned Users</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="posts">Deleted Posts</TabsTrigger>
          <TabsTrigger value="communities">Deleted Communities</TabsTrigger>
          <TabsTrigger value="marketplace">Deleted Marketplace</TabsTrigger>
          <TabsTrigger value="users">Banned Users</TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          <DeletedPostsTab />
        </TabsContent>
        <TabsContent value="communities">
          <DeletedCommunitiesTab />
        </TabsContent>
        <TabsContent value="marketplace">
          <DeletedMarketplaceTab />
        </TabsContent>
        <TabsContent value="users">
          <BannedUsersTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DeletedPostsTab() {
  const { data, isLoading } = useAdminDeletedPosts();
  const { mutate: restorePost } = useRestorePostMutation();
  const posts = data?.data?.posts || [];

  if (isLoading) return <div>Loading...</div>;
  if (posts.length === 0) return <div className="text-gray-500">No deleted posts found.</div>;

  return (
    <Card>
      <CardContent className="p-0">
        <ul className="divide-y divide-gray-200">
          {posts.map((post: any) => (
            <li key={post._id} className="flex items-center justify-between p-4">
              <div className="flex-1">
                <p className="text-sm font-medium">{post.content?.substring(0, 100)}...</p>
                <p className="text-xs text-gray-500">
                  By {post.userId?.name} • Deleted at{" "}
                  {new Date(post.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => restorePost(post._id)}>
                <RefreshCcw className="mr-2 h-4 w-4" /> Restore
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function DeletedCommunitiesTab() {
  const { data, isLoading } = useAdminDeletedCommunities();
  const { mutate: restoreCommunity } = useRestoreCommunityMutation();
  const communities = data?.data?.communities || [];

  if (isLoading) return <div>Loading...</div>;
  if (communities.length === 0)
    return <div className="text-gray-500">No deleted communities found.</div>;

  return (
    <Card>
      <CardContent className="p-0">
        <ul className="divide-y divide-gray-200">
          {communities.map((community: any) => (
            <li key={community._id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={community.avatar} />
                  <AvatarFallback>{community.name?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{community.name}</p>
                  <p className="text-xs text-gray-500">slug: {community.slug}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => restoreCommunity(community._id)}>
                <RefreshCcw className="mr-2 h-4 w-4" /> Restore
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function DeletedMarketplaceTab() {
  const { data, isLoading } = useAdminDeletedMarketplaceItems();
  const { mutate: restoreItem } = useRestoreMarketplaceItemMutation();
  const items = data?.data?.items || [];

  if (isLoading) return <div>Loading...</div>;
  if (items.length === 0)
    return <div className="text-gray-500">No deleted marketplace items found.</div>;

  return (
    <Card>
      <CardContent className="p-0">
        <ul className="divide-y divide-gray-200">
          {items.map((item: any) => (
            <li key={item._id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded bg-gray-100">
                  {item.attachments?.[0]?.url && (
                    <img
                      src={item.attachments[0].url}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-xs text-gray-500">
                    {item.currency} {item.price} • Sold by {item.seller?.name}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => restoreItem(item._id)}>
                <RefreshCcw className="mr-2 h-4 w-4" /> Restore
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function BannedUsersTab() {
  const { data, isLoading } = useAdminBannedUsers();
  const { mutate: toggleBlock } = useToggleUserBlockMutation();
  const users = data?.data?.users || [];

  if (isLoading) return <div>Loading...</div>;
  if (users.length === 0) return <div className="text-gray-500">No banned users found.</div>;

  return (
    <Card>
      <CardContent className="p-0">
        <ul className="divide-y divide-gray-200">
          {users.map((user: any) => (
            <li key={user._id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={user.avatar} />
                  <AvatarFallback>{user.name?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <Badge variant="destructive">Banned</Badge>
              </div>
              <Button variant="outline" size="sm" onClick={() => toggleBlock(user._id)}>
                <UserX className="mr-2 h-4 w-4" /> Unban
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
