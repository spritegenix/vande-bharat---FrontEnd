"use client";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useRef, useState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useUploadMedia } from "@/hooks/useUploadMedia";
import { useCreateMarketplaceItem } from "@/queries/marketplace/mutations";
import { useGetMarketplaceCategories } from "@/queries/marketplace/queries";
import { useAuthAxios } from "@/lib/axios";
import { toast } from "sonner";
import { Loader2, Store, MapPin, UploadCloud, X, Check, AlertCircle, Crown } from "lucide-react";
import { marketplaceMediaObjectSchema } from "@/types/post";
import { useQuery } from "@tanstack/react-query";
import { getMyPages } from "@/queries/user/user.api";
import { cn } from "@/lib/utils";
import { SubscriptionPricingModal } from "@/components/marketplace/SubscriptionPricingModal";
import BecomeSellerModal from "@/components/profile/BecomeSellerModal";

const productSchema = z.object({
  productName: z.string().min(1, "Product name is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().min(30, "Description must be at least 30 characters long"),
  price: z.coerce.number().positive("Price must be a positive number"),
  condition: z.string().min(1, "Condition is required"),
  location: z.string().min(1, "Location is required"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  currency: z.string().min(1, "Currency is required"),
  images: z
    .array(z.union([z.instanceof(File), marketplaceMediaObjectSchema]))
    .min(1, "At least one image is required")
    .max(10, "You can upload a maximum of 10 images.")
    .refine((files) => files.every((file) => !(file instanceof File) || file.size <= 1024 * 1024), {
      message: "Each image must be less than 1MB.",
    }),
});

export type ProductType = z.infer<typeof productSchema>;

export default function ListingForm() {
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const form = useForm<ProductType>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      productName: "",
      category: "",
      description: "",
      price: undefined,
      condition: "New",
      location: "",
      phoneNumber: "",
      currency: "INR",
      images: [],
    },
  });

  const { control, reset, handleSubmit, watch, setValue } = form;
  const currentImages = watch("images");

  const axios = useAuthAxios();
  const { data: categories } = useGetMarketplaceCategories();
  const { data: pagesData, isLoading: isLoadingPages } = useQuery({
    queryKey: ["myPages"],
    queryFn: async () => getMyPages(axios),
  });

  const myPages = pagesData?.data || [];
  const [selectedPageId, setSelectedPageId] = useState<string>("");

  // Select the first page automatically if available
  useEffect(() => {
    if (myPages.length > 0 && !selectedPageId) {
      setSelectedPageId(myPages[0]._id);
    }
  }, [myPages, selectedPageId]);

  const { mutateAsync: uploadMedia } = useUploadMedia(axios, "products");
  const { mutateAsync: createMarketplaceItem } = useCreateMarketplaceItem();

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const validFiles: File[] = [];
      const oversizedFiles: string[] = [];

      Array.from(files).forEach((file) => {
        if (file instanceof File && file.type.startsWith("image/")) {
          if (file.size <= 1024 * 1024) {
            if (currentImages.length + validFiles.length < 10) {
              validFiles.push(file);
            } else {
              toast.warning("Maximum of 10 images allowed.");
            }
          } else {
            oversizedFiles.push(file.name);
          }
        }
      });

      if (oversizedFiles.length > 0) {
        toast.error(`Images exceed 1MB limit: ${oversizedFiles.join(", ")}`);
      }

      if (validFiles.length > 0) {
        const updatedImages = [...currentImages, ...validFiles];
        setValue("images", updatedImages);

        // Generate previews
        const newPreviews = validFiles.map((file) => URL.createObjectURL(file));
        setImagePreview((prev) => [...prev, ...newPreviews]);
      }
    },
    [currentImages, setValue],
  );

  const handleRemoveImage = (index: number) => {
    const newPreviews = [...imagePreview];
    newPreviews.splice(index, 1);
    setImagePreview(newPreviews);

    const newImages = [...currentImages];
    newImages.splice(index, 1);
    setValue("images", newImages);
  };

  const handleGetLocation = async () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await response.json();
          const address = data.address || {};
          const loc = [address.city, address.town, address.village, address.state]
            .filter(Boolean)
            .join(", ");

          if (loc) {
            setValue("location", loc);
            toast.success("Location updated");
          } else {
            toast.error("Could not verify location");
          }
        } catch (error) {
          console.error("Geocoding error:", error);
          toast.error("Failed to fetch location address");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Location error:", error);
        toast.error("Unable to retrieve location");
        setIsLocating(false);
      },
    );
  };

  const onSubmit = async (values: ProductType) => {
    if (!selectedPageId) {
      toast.error("Please select a Business Page to create a listing.");
      return;
    }

    setIsSubmitting(true);
    try {
      const uploadedAttachments = await Promise.all(
        values.images.map(async (image) => {
          if (image instanceof File) {
            return await uploadMedia(image);
          }
          return image;
        }),
      );

      const createPayload = {
        title: values.productName,
        description: values.description,
        price: values.price,
        condition: values.condition,
        location: values.location,
        phoneNumber: values.phoneNumber,
        currency: values.currency,
        marketplaceCategoryId: values.category,
        attachments: uploadedAttachments,
        pageId: selectedPageId,
      };

      await createMarketplaceItem(createPayload);

      reset();
      setImagePreview([]);
      toast.success("Listing created successfully!");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Create listing error:", error);
      const msg = error?.response?.data?.message || error.message || "Failed to create listing";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingPages) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const [isSellerModalOpen, setIsSellerModalOpen] = useState(false);

  // Block if no pages
  if (myPages.length === 0) {
    return (
      <>
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center duration-500 animate-in fade-in zoom-in dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 rounded-full bg-white p-4 shadow-sm dark:bg-zinc-800">
            <Store className="h-10 w-10 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Business Page Required
          </h3>
          <p className="mt-2 max-w-md text-gray-600 dark:text-gray-400">
            To maintain quality, marketplace listings can only be created by Business Pages.
          </p>
          <Button className="mt-6 font-semibold" onClick={() => setIsSellerModalOpen(true)}>
            Create Business Page
          </Button>
        </div>
        <BecomeSellerModal open={isSellerModalOpen} onClose={() => setIsSellerModalOpen(false)} />
      </>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const selectedPage = myPages.find((p: any) => p._id === selectedPageId);
  return (
    <div className="mx-auto max-w-4xl px-2 pb-12 pt-5 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          Add New Listing
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 sm:text-base">
          Create a new product listing for your business.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
          {/* Section 1: Business Profile Selection */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-3 py-3 dark:border-zinc-800 dark:bg-zinc-800/50 sm:px-6 sm:py-4">
              <Store className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Business Profile</h2>
            </div>
            <div className="p-3 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {myPages.map((page: any) => {
                  const isSelected = selectedPageId === page._id;
                  const isPremium =
                    page.subscription?.status && page.subscription?.status !== "free";

                  return (
                    <div
                      key={page._id}
                      onClick={() => setSelectedPageId(page._id)}
                      className={cn(
                        "relative cursor-pointer rounded-lg border-2 p-3 transition-all hover:bg-gray-50 dark:hover:bg-zinc-800/50 sm:p-4",
                        isSelected
                          ? "bg-primary/5 dark:bg-primary/10 border-primary ring-1 ring-primary"
                          : "border-gray-200 dark:border-zinc-800",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200 dark:bg-zinc-800">
                          {page.avatar ? (
                            <img
                              src={page.avatar}
                              alt={page.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                              {page.name?.[0]}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-semibold text-gray-900 dark:text-gray-100">
                            {page.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs">
                            {isPremium ? (
                              <span className="flex items-center gap-1 font-medium text-amber-600">
                                <Crown className="h-3 w-3" /> {page.subscription?.status}
                              </span>
                            ) : (
                              <span className="capitalize text-gray-500 dark:text-gray-400">
                                {page.subscription?.status || "Free"} Plan
                              </span>
                            )}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="absolute right-2 top-2 text-primary">
                            <Check className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-md bg-blue-50 p-3 text-sm text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p>
                  You are posting as <strong>{selectedPage?.name}</strong>.
                  {!selectedPage?.subscription?.status ||
                  selectedPage?.subscription?.status === "free" ? (
                    <>
                      {" Free plan allows 3 active listings. "}
                      <button
                        type="button"
                        onClick={() => setIsPricingOpen(true)}
                        className="font-bold underline hover:text-blue-900 dark:hover:text-blue-200"
                      >
                        Upgrade for more
                      </button>
                      .
                    </>
                  ) : (
                    ` ${selectedPage?.subscription?.status} plan active.`
                  )}
                </p>
              </div>
            </div>
          </div>

          <SubscriptionPricingModal
            open={isPricingOpen}
            onOpenChange={setIsPricingOpen}
            currentPlan={selectedPage?.subscription?.status || "free"}
            pageId={selectedPageId}
          />

          {/* Section 2: Product Details */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-gray-200 bg-gray-50 px-3 py-3 dark:border-zinc-800 dark:bg-zinc-800/50 sm:px-6 sm:py-4">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Product Details</h2>
            </div>
            <div className="space-y-4 p-3 sm:space-y-6 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                <FormField
                  control={control}
                  name="productName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Handmade Ceramic Vase" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[220px]">
                            {categories?.pages
                              ?.flatMap((page) => page.items)
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              ?.map((cat: any) => (
                                <SelectItem key={cat._id} value={cat._id}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                <FormField
                  control={control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0.00"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.value)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Currency</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["INR", "USD", "EUR", "GBP", "JPY"].map((curr) => (
                              <SelectItem key={curr} value={curr}>
                                {curr}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                <FormField
                  control={control}
                  name="condition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condition</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Condition" />
                          </SelectTrigger>
                          <SelectContent>
                            {["New", "Like New", "Good", "Fair"].map((c) => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                  <FormField
                    control={control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input placeholder="City, State" {...field} />
                          </FormControl>
                          <Button
                            size="icon"
                            variant="outline"
                            type="button"
                            onClick={handleGetLocation}
                            disabled={isLocating}
                          >
                            {isLocating ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <MapPin className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <FormField
                control={control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe your product details..."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Section 3: Media */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-gray-200 bg-gray-50 px-3 py-3 dark:border-zinc-800 dark:bg-zinc-800/50 sm:px-6 sm:py-4">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Media & Contact</h2>
            </div>
            <div className="space-y-6 p-3 sm:p-6">
              <FormField
                control={control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+91 9876543210" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="images"
                render={() => (
                  <FormItem>
                    <FormLabel>Product Images (Max 10)</FormLabel>
                    <FormControl>
                      <div className="space-y-4">
                        <div
                          className={cn(
                            "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors sm:p-8",
                            isDragging
                              ? "bg-primary/5 border-primary"
                              : "border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:hover:bg-zinc-800/50",
                            "cursor-pointer",
                          )}
                          onClick={() => imageInputRef.current?.click()}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                          }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            const files = Array.from(e.dataTransfer.files);
                            handleFiles(files);
                          }}
                        >
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            ref={imageInputRef}
                            onChange={(e) => handleFiles(Array.from(e.target.files || []))}
                          />
                          <div className="mb-3 rounded-full bg-gray-100 p-3 dark:bg-zinc-800 sm:p-4">
                            <UploadCloud className="h-6 w-6 text-gray-400 sm:h-8 sm:w-8" />
                          </div>
                          <p className="text-center text-sm font-medium text-gray-900 dark:text-white">
                            Click to upload or drag and drop
                          </p>
                          <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-400">
                            SVG, PNG, JPG or GIF (max. 10 images)
                          </p>
                        </div>

                        {imagePreview.length > 0 && (
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-5">
                            {imagePreview.map((src, idx) => (
                              <div
                                key={idx}
                                className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-zinc-800 dark:bg-zinc-800"
                              >
                                <img
                                  src={src}
                                  alt="preview"
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveImage(idx)}
                                  className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity hover:bg-red-500 group-hover:opacity-100"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full min-w-[150px] md:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...
                </>
              ) : (
                "Create Listing"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
