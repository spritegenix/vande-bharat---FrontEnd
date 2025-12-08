"use client";

import React, { useState } from "react";
import { User } from "@/types/user";
import { Edit, Save, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import { useUpdateProfile } from "@/queries/user/user.mutation";
import { useUserStore } from "@/stores/userStore";

const formSchema = z.object({
  interestsString: z.string(),
});

interface SpecializationsProps {
  user: User;
}

export const Specializations = ({ user }: SpecializationsProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const { user: currentUser } = useUserStore();
  const { mutate: updateProfile } = useUpdateProfile();

  const isOwner = currentUser?._id === user._id;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      interestsString: user.interest?.join(", ") || "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const interestsList = values.interestsString
      .split(",")
      .map((i) => i.trim())
      .filter(Boolean);
    // Send only the field being updated
    updateProfile({ interest: interestsList } as any);
    setIsEditing(false);
  };

  // If viewing other profile and no data, don't show section
  if ((!user.interest || user.interest.length === 0) && !isOwner) return null;

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Specializations</h3>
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

      <div>
        {isEditing ? (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 rounded-xl border bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/10"
            >
              <FormField
                control={form.control}
                name="interestsString"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Temple Architecture, Cultural History..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>Separate interests with commas</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2">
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
          <div className="flex flex-wrap gap-2">
            {user.interest?.map((interest, index) => (
              <span
                key={index}
                className="inline-flex items-center rounded-md bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
              >
                {interest}
              </span>
            ))}
            {user.interest?.length === 0 && isOwner && (
              <p className="text-sm italic text-gray-400">Add your specializations...</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
