"use client";

import React, { useState, useEffect } from "react";
import { useAdminAxios } from "@/lib/axios";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { CategoryList } from "@/components/admin/marketplace/CategoryList";
import { CategoryForm } from "@/components/admin/marketplace/CategoryForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Category {
  _id: string;
  name: string;
  description?: string;
  slug: string;
}

export default function MarketplaceCategoryPage() {
  const axios = useAdminAxios();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/marketplace-categories/all-categories");
      // The controller returns data inside `data.items` based on the code I read
      const data = response.data.data.items;
      setCategories(data);
    } catch (error) {
      toast.error("Failed to load categories");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreateCategory = async (data: { name: string; description?: string }) => {
    try {
      await axios.post("/marketplace-categories/create-category", data);
      toast.success("Category created successfully");
      setIsDialogOpen(false);
      fetchCategories();
    } catch (error) {
      toast.error("Failed to create category");
      console.error(error);
    }
  };

  const handleDeleteCategory = async (slug: string) => {
    try {
      await axios.patch(`/marketplace-categories/category/${slug}/delete`);
      toast.success("Category deleted successfully");
      fetchCategories();
    } catch (error) {
      toast.error("Failed to delete category");
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Marketplace Categories
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage categories for the marketplace
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Category
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Category</DialogTitle>
            </DialogHeader>
            <CategoryForm onSubmit={handleCreateCategory} />
          </DialogContent>
        </Dialog>
      </div>

      <CategoryList categories={categories} loading={loading} onDelete={handleDeleteCategory} />
    </div>
  );
}
