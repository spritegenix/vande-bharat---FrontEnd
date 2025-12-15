"use client";
import { useState } from "react";
import { Search, Trash2, Users, RefreshCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminCommunities, useAdminDeletedCommunities } from "@/queries/admin/admin.queries";
import {
  useDeleteCommunityMutation,
  useRestoreCommunityMutation,
} from "@/queries/admin/admin.mutation";

export default function CommunitiesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("active");

  // Active Communities Query
  const { data: activeData, isLoading: isActiveLoading } = useAdminCommunities(page, search, 10);

  // Deleted Communities Query
  const { data: deletedData, isLoading: isDeletedLoading } = useAdminDeletedCommunities(page, 10);

  const { mutate: deleteCommunity } = useDeleteCommunityMutation();
  const { mutate: restoreCommunity } = useRestoreCommunityMutation();

  const activeCommunities = activeData?.data?.communities || [];
  const deletedCommunities = deletedData?.data?.communities || [];

  const handleDelete = (communityId: string) => {
    if (!confirm("Are you sure you want to delete this community?")) return;
    deleteCommunity(communityId);
  };

  const handleRestore = (communityId: string) => {
    if (!confirm("Are you sure you want to restore this community?")) return;
    restoreCommunity(communityId);
  };

  const renderCommunityList = (communities: any[], isDeleted: boolean) => {
    if (communities.length === 0) {
      return (
        <div className="px-6 py-4 text-center text-gray-500">
          No {isDeleted ? "deleted" : "active"} communities found.
        </div>
      );
    }

    return (
      <ul role="list" className="divide-y divide-gray-200">
        {communities.map((community: any) => (
          <li
            key={community._id}
            className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <div className="flex items-center">
              <Avatar className="h-10 w-10">
                <AvatarImage src={community.avatar} alt={community.name} />
                <AvatarFallback>
                  <Users className="h-5 w-5 text-gray-400" />
                </AvatarFallback>
              </Avatar>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {community.name}
                </p>
                <div className="text-sm text-gray-500">
                  {community.memberCount !== undefined
                    ? `${community.memberCount} members`
                    : `slug: ${community.slug}`}
                </div>
              </div>
            </div>
            {isDeleted ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRestore(community._id)}
                className="text-green-600 hover:bg-green-50 hover:text-green-900"
              >
                <RefreshCcw className="mr-2 h-4 w-4" />
                Restore
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(community._id)}
                className="text-red-600 hover:bg-red-50 hover:text-red-900"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Communities Management
        </h1>
      </div>

      <Tabs defaultValue="active" value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="active">Active Communities</TabsTrigger>
            <TabsTrigger value="deleted">Deleted Communities</TabsTrigger>
          </TabsList>

          {activeTab === "active" && (
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input
                type="text"
                placeholder="Search communities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          )}
        </div>

        <Card className="mt-4">
          <CardContent className="p-0">
            <TabsContent value="active" className="m-0">
              {isActiveLoading ? (
                <div className="px-6 py-4 text-center">Loading...</div>
              ) : (
                renderCommunityList(activeCommunities, false)
              )}
            </TabsContent>

            <TabsContent value="deleted" className="m-0">
              {isDeletedLoading ? (
                <div className="px-6 py-4 text-center">Loading...</div>
              ) : (
                renderCommunityList(deletedCommunities, true)
              )}
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}
