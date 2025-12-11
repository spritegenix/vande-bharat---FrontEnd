"use client";
import { useState } from "react";
import { Search, Trash2, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminCommunities } from "@/queries/admin/admin.queries";
import { useDeleteCommunityMutation } from "@/queries/admin/admin.mutation";

export default function CommunitiesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminCommunities(page, search);
  const { mutate: deleteCommunity } = useDeleteCommunityMutation();

  const communities = data?.data?.communities || [];

  const handleDelete = (communityId: string) => {
    if (!confirm("Are you sure you want to delete this community?")) return;
    deleteCommunity(communityId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Communities Management</h1>
      </div>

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

      <Card>
        <CardContent className="p-0">
          <ul role="list" className="divide-y divide-gray-200">
            {isLoading ? (
              <li className="px-6 py-4 text-center">Loading...</li>
            ) : communities.length === 0 ? (
              <li className="px-6 py-4 text-center text-gray-500">No communities found.</li>
            ) : (
              communities.map((community: any) => (
                <li
                  key={community._id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
                >
                  <div className="flex items-center">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={community.avatar} alt={community.name} />
                      <AvatarFallback>
                        <Users className="h-5 w-5 text-gray-400" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">{community.name}</p>
                      <p className="text-sm text-gray-500">{community.memberCount} members</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(community._id)}
                    className="text-red-600 hover:bg-red-50 hover:text-red-900"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </li>
              ))
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
