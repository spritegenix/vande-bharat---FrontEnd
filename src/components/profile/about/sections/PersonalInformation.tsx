"use client";

import React, { useState } from "react";
import { User } from "@/types/user";
import {
  GraduationCap,
  Briefcase,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Edit,
  X,
  Save,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useUpdateProfile } from "@/queries/user/user.mutation";
import { useUserStore } from "@/stores/userStore";

const formSchema = z.object({
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  education: z.string().max(100).optional(),
  jobTitle: z.string().max(100).optional(),
  organization: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
});

interface PersonalInformationProps {
  user: User;
}

export const PersonalInformation = ({ user }: PersonalInformationProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const { user: currentUser } = useUserStore();
  const { mutate: updateProfile } = useUpdateProfile();

  const isOwner = currentUser?._id === user._id;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bio: user.bio || "",
      education: user.education || "",
      jobTitle: user.jobTitle || "",
      organization: user.organization || "",
      city: user.city || "",
      state: user.state || "",
      country: user.country || "",
    },
  });

  React.useEffect(() => {
    form.reset({
      bio: user.bio || "",
      education: user.education || "",
      jobTitle: user.jobTitle || "",
      organization: user.organization || "",
      city: user.city || "",
      state: user.state || "",
      country: user.country || "",
    });
  }, [user, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Send only the validated form values
    updateProfile(values as any);
    setIsEditing(false);
  };

  const joinDate = user.createdAt ? new Date(user.createdAt) : null;
  const formattedJoinDate = joinDate
    ? joinDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "";

  return (
    <div className="mb-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Personal Information</h3>
        <div className="flex items-center gap-2">
          {user.isAadhaarVerified && (
            <div className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </div>
          )}
          {isOwner && !isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-8 w-8 p-0 text-gray-500 hover:text-orange-600"
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="">
        {isEditing ? (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 rounded-xl border bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/10"
            >
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tell us about yourself..."
                        className="resize-none"
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="education"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Education</FormLabel>
                      <FormControl>
                        <Input placeholder="PhD in History..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="jobTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Senior Researcher" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="organization"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Organization</FormLabel>
                    <FormControl>
                      <Input placeholder="Heritage Foundation" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="Mumbai" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <FormControl>
                        <Input placeholder="Maharashtra" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Input placeholder="India" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save
                </Button>
              </div>
            </form>
          </Form>
        ) : (
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            {user.bio && <p className="whitespace-pre-wrap leading-relaxed">{user.bio}</p>}

            <div className="space-y-2">
              {user.education && (
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-5 w-5 text-gray-400" />
                  <span>{user.education}</span>
                </div>
              )}

              {(user.jobTitle || user.organization) && (
                <div className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  <span>
                    {user.jobTitle}
                    {user.jobTitle && user.organization && (
                      <span className="mx-1 text-gray-400">at</span>
                    )}
                    {user.organization}
                  </span>
                </div>
              )}

              {(user.city || user.country) && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <span>{[user.city, user.state, user.country].filter(Boolean).join(", ")}</span>
                </div>
              )}

              {formattedJoinDate && (
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-5 w-5 text-gray-400" />
                  <span>Joined {formattedJoinDate}</span>
                </div>
              )}
            </div>

            {!user.bio && !user.education && !user.jobTitle && !user.city && isOwner && (
              <p className="text-sm italic text-gray-400">Add your personal details...</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
