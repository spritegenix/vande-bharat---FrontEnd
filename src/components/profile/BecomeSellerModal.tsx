import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuthAxios } from "@/lib/axios";
import { createBusinessProfile } from "@/queries/user/user.api";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

// Schema matching backend
const businessSchema = z.object({
  businessName: z.string().min(3, "Business Name must be at least 3 chars"),
  category: z.string().min(3, "Category is required"),
  gstNumber: z.string().optional(), // Make optional here, backend validates format if provided
});

type BusinessFormValues = z.infer<typeof businessSchema>;

interface BecomeSellerModalProps {
  open: boolean;
  onClose: () => void;
}

export default function BecomeSellerModal({ open, onClose }: BecomeSellerModalProps) {
  const axios = useAuthAxios();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<BusinessFormValues>({
    resolver: zodResolver(businessSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: BusinessFormValues) => createBusinessProfile(axios, data),
    onSuccess: (response: any) => {
      toast.success("Congratulations! You are now a Business Seller.");

      // Optimistically update the myPages list with the new page
      queryClient.setQueryData(["myPages"], (old: any) => {
        if (!old) return { success: true, data: [response.data] };
        return {
          ...old,
          data: [...(old.data || []), response.data],
        };
      });

      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      queryClient.invalidateQueries({ queryKey: ["myPages"] });
      onClose();
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to upgrade profile");
    },
  });

  const onSubmit = (data: BusinessFormValues) => {
    mutation.mutate(data);
  };

  const categories = [
    "Electronics",
    "Fashion",
    "Home & Garden",
    "Automotive",
    "Collectibles",
    "Sports",
    "Other",
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Become a Verified Seller</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="businessName">Business Name</Label>
            <Input
              id="businessName"
              {...register("businessName")}
              placeholder="e.g. Sprite Tech Store"
            />
            {errors.businessName && (
              <p className="text-xs text-red-500">{errors.businessName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Business Category</Label>
            <Select onValueChange={(val) => setValue("category", val)}>
              <SelectTrigger>
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="gstNumber">GST Number (Optional)</Label>
            <Input
              id="gstNumber"
              {...register("gstNumber")}
              placeholder="GSTIN (For Verified Badge)"
            />
            <p className="text-xs text-muted-foreground">
              Provide verified GST to get the Blue Tick badge.
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Upgrade to Business
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
