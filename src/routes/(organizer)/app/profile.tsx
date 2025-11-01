"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileImageUpload } from "@/components/shared/profile-image-upload";
import { createFileRoute } from "@tanstack/react-router";
import { useForm, Controller } from "react-hook-form";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useEffect } from "react";
import { toast } from "sonner";
import { Briefcase, Mail, Phone, Shield } from "lucide-react";

export const Route = createFileRoute("/(organizer)/app/profile")({
  component: RouteComponent,
});

type ProfileFormData = {
  name: string;
  image?: string;
  email?: string;
  phone?: string;
  bio?: string;
};

function RouteComponent() {
  const profile = useQuery(api.organizer.profile.getProfile);
  const updateProfile = useMutation(api.organizer.profile.updateProfile);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<ProfileFormData>();

  // Reset form when profile data loads
  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name || "",
        image: profile.image,
        email: profile.email,
        phone: profile.phone,
        bio: profile.bio,
      });
    }
  }, [profile, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      // Update user profile fields
      await updateProfile({
        name: data.name,
        image: data.image,
        phone: data.phone,
        bio: data.bio,
      });

      // Reset form with new values to clear isDirty state
      reset(data);

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update profile"
      );
    }
  };

  if (profile === undefined || profile === null) {
    return (
      <div>
        <div className="mb-6">
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="w-full h-[600px]" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="dashboard-title">Profile Settings</h1>
        <p className="dashboard-description">
          Manage your personal information and preferences
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Save Button */}
        <div className="flex justify-end">
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your profile details</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-row gap-6">
            {/* Profile Image */}
            <div className="flex justify-center min-w-[200px]">
              <Controller
                name="image"
                control={control}
                render={({ field }) => (
                  <ProfileImageUpload
                    value={field.value}
                    name={profile?.name || undefined}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                  />
                )}
              />
            </div>
            <div className="space-y-6 flex-1">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  {...register("name", { required: true })}
                  disabled={isSubmitting}
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile?.email || ""}
                  disabled
                />
                <p className="text-xs text-muted-foreground">
                  Email is managed by your authentication provider
                </p>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  {...register("phone")}
                  disabled={isSubmitting}
                />
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us about yourself..."
                  rows={4}
                  {...register("bio")}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
