import Image from "next/image";
import React, { useRef, useState } from "react";
import { Button } from "../ui/button";
import { Camera, MessageCircle } from "lucide-react";
import { Input } from "../ui/input";
import ImageCropperModal from "../common/ImageCropperModal";
import { useMutation } from "@tanstack/react-query";
import { getPresignedUrl, updateUserProfilePic, uploadToS3 } from "@/queries/user/user.api";
import { toast } from "sonner";
import { useUserStore } from "@/stores/userStore";
import { useParams, useRouter } from "next/navigation";
import { useAuthAxios } from "@/lib/axios";
import { useSendRequest } from "@/queries/user/user.mutation";
import { initiateDigilockerVerification } from "@/queries/user/user.api";
import { ShieldCheck } from "lucide-react";
import { useStartChat } from "@/queries/chat/chat.queries";

import BecomeSellerModal from "./BecomeSellerModal";
import { Store } from "lucide-react";

export default function ProfileNameSection({
  profileImage,
  name,
  followStatus,
  canEdit,
  profileId,
}: {
  profileImage: string;
  name: string;
  followStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | null;
  canEdit: boolean;
  profileId: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [currentFollowStatus, setCurrentFollowStatus] = useState(followStatus);
  const [imageSrc, setImageSrc] = useState<string>(
    profileImage || "/images/profile/profile-img.webp",
  );
  const params = useParams();
  const router = useRouter();
  const [openModal, setOpenModal] = useState(false);
  const [openSellerModal, setOpenSellerModal] = useState(false); // New State
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const { user } = useUserStore();
  const slug = params.slug as string;
  const { mutate: startChat, isPending: isStartingChat } = useStartChat();
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageSrc(reader.result as string);
      setOpenModal(true);
    };
    reader.readAsDataURL(file);
  };
  const axios = useAuthAxios();
  const updateCoverMutation = useMutation({
    mutationFn: async (blob: Blob) => {
      try {
        const file = new File([blob], "profile.jpg", { type: blob.type });

        const { uploadUrl, fileUrl } = await getPresignedUrl(axios, file, "avatars");

        if (!uploadUrl || !fileUrl) {
          throw new Error("2. Failed to get pre-signed URL from backend");
        }

        await uploadToS3(axios, uploadUrl, file);

        await updateUserProfilePic(axios, fileUrl);

        return fileUrl;
      } catch (err) {
        console.error("❌ Mutation failed:", err);
        throw err; // rethrow so onError gets triggered
      }
    },
    onSuccess: () => {
      toast.success("Profile photo updated!");
    },
    onError: (err: Error) => {
      toast.error("Failed to update profile photo.");
      console.error("onError:", err?.message || err);
    },
  });
  const { mutate } = useSendRequest();
  const handleFollow = (id: string) => {
    mutate({ toUserId: id });
    setCurrentFollowStatus("PENDING");
  };
  return (
    <div className="absolute bottom-6 w-full md:-bottom-4 lg:-bottom-0">
      <div className="relative flex w-full flex-col items-center justify-between md:flex-row md:items-end">
        <div className="flex flex-col lg:flex-row lg:items-end lg:space-x-4">
          {/* Profile Image */}

          <div className="relative h-40 w-40 md:left-1/3 md:h-44 md:w-44 lg:left-4">
            <Image
              src={croppedImage || imageSrc}
              alt="Profile"
              fill
              className="aspect-square rounded-full border-4 border-white shadow-lg dark:border-black"
            />
            <div className="absolute bottom-5 right-2 rounded-full bg-offwhite p-1 dark:bg-gray-900">
              {user && slug && user.slug === slug && (
                <Button
                  type="button"
                  variant={"ghost"}
                  className="h-8 w-8 rounded-full p-0"
                  onClick={() => {
                    if (inputRef.current) {
                      inputRef.current.value = ""; // ✅ reset before opening picker
                      inputRef.current.click();
                    }
                  }}
                >
                  <Camera />
                </Button>
              )}
              <Input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
            {openModal && (
              <ImageCropperModal
                imageSrc={imageSrc}
                isOpen={openModal}
                onClose={() => {
                  setOpenModal(false);
                }}
                aspect={1 / 1}
                onCropComplete={(blob) => {
                  setOpenModal(false);
                  const url = URL.createObjectURL(blob);
                  setCroppedImage(url); // set preview
                  updateCoverMutation.mutate(blob);
                }}
              />
            )}
          </div>

          {/* Name */}
          <div className="m-5 text-center">
            <h2 className="text-xl font-semibold text-black drop-shadow-md dark:text-white md:text-2xl">
              {name}
            </h2>
          </div>
        </div>

        {!canEdit && (
          <div className="flex gap-2 md:m-5 md:mr-9">
            <Button
              className="px-4 py-2"
              variant="outline"
              disabled={isStartingChat}
              onClick={() => {
                console.log("StartChat clicked with recipientId:", profileId);
                startChat(
                  { recipientId: profileId },
                  {
                    onSuccess: (data) => {
                      console.log("Success:", data);
                      router.push(`/chat?conversationId=${data.data._id}`);
                    },
                    onError: (err) => {
                      console.error("StartChat Error:", err);
                      toast.error("Failed to start chat");
                    },
                  },
                );
              }}
            >
              <MessageCircle className="mr-2 h-4 w-4" /> Message
            </Button>
            {currentFollowStatus !== "REJECTED" && (
              <Button className="px-4 py-2" onClick={() => handleFollow(profileId)}>
                {currentFollowStatus === "PENDING"
                  ? "Requested"
                  : currentFollowStatus === "ACCEPTED"
                    ? "Following"
                    : "Follow"}
              </Button>
            )}
          </div>
        )}

        {canEdit && (
          <div className="flex gap-2 md:m-5 md:mr-9">
            {/* New Become Seller Button */}
            {user?.role !== "business" && (
              <Button
                className="border border-blue-200 bg-blue-100 px-4 py-2 text-blue-700 hover:bg-blue-200"
                variant="ghost"
                onClick={() => setOpenSellerModal(true)}
              >
                <Store className="mr-2 h-4 w-4" /> Become a Seller
              </Button>
            )}

            {user?.isAadhaarVerified ? (
              <Button
                className="border border-green-200 bg-green-100 px-4 py-2 text-green-700 hover:bg-green-200"
                variant="ghost"
              >
                <ShieldCheck className="mr-2 h-4 w-4" /> Verified
              </Button>
            ) : (
              <Button
                className="hidden px-4 py-2 text-white"
                onClick={async () => {
                  try {
                    const { url } = await initiateDigilockerVerification(axios);
                    if (url) window.location.href = url;
                  } catch (err: unknown) {
                    toast.error("Failed to initiate verification");
                    console.error("Failed to initiate verification", err);
                  }
                }}
              >
                Verify Aadhaar
              </Button>
            )}
          </div>
        )}
      </div>
      <BecomeSellerModal open={openSellerModal} onClose={() => setOpenSellerModal(false)} />
    </div>
  );
}
