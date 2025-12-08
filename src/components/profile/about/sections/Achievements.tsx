"use client";

import React, { useState } from "react";
import { User } from "@/types/user";
import { Edit, Save, X, Plus, Trash2 } from "lucide-react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useUpdateProfile } from "@/queries/user/user.mutation";
import { useUserStore } from "@/stores/userStore";

const formSchema = z.object({
  achievements: z
    .array(z.object({ value: z.string().min(1, "Achievement cannot be empty") }))
    .max(20, "Max 20 achievements"),
});

interface AchievementsProps {
  user: User;
}

export const Achievements = ({ user }: AchievementsProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const { user: currentUser } = useUserStore();
  const { mutate: updateProfile } = useUpdateProfile();

  const isOwner = currentUser?._id === user._id;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      achievements: user.achievements?.map((a) => ({ value: a })) || [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "achievements",
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const achievementsList = values.achievements.map((a) => a.value);
    // Send only the field being updated
    updateProfile({ achievements: achievementsList } as any);
    setIsEditing(false);
  };

  if ((!user.achievements || user.achievements.length === 0) && !isOwner) return null;

  return (
    <div className="mb-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Recent Achievements</h3>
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
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <FormField
                      control={form.control}
                      name={`achievements.${index}.value`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input placeholder="Awarded Best Researcher..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ value: "" })}
                className="w-full border-dashed"
              >
                <Plus className="mr-2 h-4 w-4" /> Add Achievement
              </Button>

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
          <ul className="list-inside list-disc space-y-2 text-gray-700 dark:text-gray-300">
            {user.achievements?.map((achievement, index) => (
              <li key={index} className="leading-relaxed">
                {achievement}
              </li>
            ))}
            {user.achievements?.length === 0 && isOwner && (
              <p className="list-none text-sm italic text-gray-400">
                Add your recent achievements...
              </p>
            )}
          </ul>
        )}
      </div>
    </div>
  );
};
