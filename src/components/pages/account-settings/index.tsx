"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2, User, Mail, Phone, Building2, Copy, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const AccountSettingsPage = () => {
  const user = useQuery(api.organizer.profile.getProfile);
  const organizations = useQuery(api.organizer.organization.getUserOrganizations);
  const updateProfile = useMutation(api.organizer.profile.updateProfile);
  const switchOrganization = useMutation(api.organizer.organization.switchOrganization);

  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
  });

  // Update form when user data loads
  if (user && formData.name === "" && formData.phone === "" && formData.bio === "") {
    setFormData({
      name: user.name || "",
      phone: user.phone || "",
      bio: user.bio || "",
    });
  }

  const handleUpdateProfile = async () => {
    setIsUpdating(true);
    try {
      await updateProfile({
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
      });
      toast.success("Profile updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
      console.error("Error updating profile:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangeDefaultOrg = async (organizationId: Id<"organization">) => {
    try {
      await switchOrganization({ organizationId });
      toast.success("Default organization updated");
    } catch (error: any) {
      toast.error(error.message || "Failed to update default organization");
      console.error("Error switching organization:", error);
    }
  };

  const handleCopyUserId = () => {
    if (user?._id) {
      navigator.clipboard.writeText(user._id);
      toast.success("User ID copied to clipboard");
    }
  };

  const hasChanges =
    user &&
    (formData.name !== (user.name || "") ||
      formData.phone !== (user.phone || "") ||
      formData.bio !== (user.bio || ""));

  if (!user) {
    return (
      <div className="w-full space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your personal account settings and preferences
        </p>
      </div>

      <div className="space-y-6">
        {/* Avatar Card */}
        <Card>
          <CardHeader>
            <CardTitle>Avatar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  This is your avatar.
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Click on the avatar to upload a custom one from your files.
                </p>
              </div>
              {user.image}
              <Avatar className="size-20 shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
                {user.image ? (
                  <AvatarImage src={user.image || ""} />
                ) : (
                  <AvatarFallback className="bg-primary/10">
                    <User className="size-8 text-primary" />
                  </AvatarFallback>
                )}
              </Avatar>
            </div>
          </CardContent>
        </Card>

        {/* Display Name Card */}
        <Card>
          <CardHeader>
            <CardTitle>Display Name</CardTitle>
            <CardDescription>Your full name as it appears across the platform</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isUpdating}
                placeholder="Enter your full name"
              />
            </div>
            {hasChanges && (
              <div className="flex gap-3">
                <Button onClick={handleUpdateProfile} disabled={isUpdating} className="gap-2">
                  {isUpdating && <Loader2 className="size-4 animate-spin" />}
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    setFormData({
                      name: user.name || "",
                      phone: user.phone || "",
                      bio: user.bio || "",
                    })
                  }
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Email Card */}
        <Card>
          <CardHeader>
            <CardTitle>Email Address</CardTitle>
            <CardDescription>Your email address used for login and notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
              <Mail className="size-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">{user.email || "No email"}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Managed by your Google account
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Phone Number Card */}
        <Card>
          <CardHeader>
            <CardTitle>Phone Number</CardTitle>
            <CardDescription>Optional phone number for account recovery</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={isUpdating}
                  placeholder="+1 (555) 000-0000"
                  className="pl-10"
                />
              </div>
            </div>
            {hasChanges && (
              <div className="flex gap-3">
                <Button onClick={handleUpdateProfile} disabled={isUpdating} className="gap-2">
                  {isUpdating && <Loader2 className="size-4 animate-spin" />}
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    setFormData({
                      name: user.name || "",
                      phone: user.phone || "",
                      bio: user.bio || "",
                    })
                  }
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bio Card */}
        <Card>
          <CardHeader>
            <CardTitle>Bio</CardTitle>
            <CardDescription>A short bio about yourself</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                disabled={isUpdating}
                placeholder="Tell us a bit about yourself..."
                rows={4}
              />
            </div>
            {hasChanges && (
              <div className="flex gap-3">
                <Button onClick={handleUpdateProfile} disabled={isUpdating} className="gap-2">
                  {isUpdating && <Loader2 className="size-4 animate-spin" />}
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    setFormData({
                      name: user.name || "",
                      phone: user.phone || "",
                      bio: user.bio || "",
                    })
                  }
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Default Organization Card */}
        <Card>
          <CardHeader>
            <CardTitle>Default Organization</CardTitle>
            <CardDescription>
              The organization you'll see when you first log in
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="defaultOrg">Default Organization</Label>
              <Select
                value={user.selectedOrganizationId || ""}
                onValueChange={(value) => handleChangeDefaultOrg(value as Id<"organization">)}
              >
                <SelectTrigger id="defaultOrg">
                  <SelectValue placeholder="Select default organization" />
                </SelectTrigger>
                <SelectContent>
                  {organizations?.map((org) => (
                    <SelectItem key={org._id} value={org._id}>
                      <div className="flex items-center gap-2">
                        <Building2 className="size-4" />
                        {org.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* User ID Card */}
        <Card>
          <CardHeader>
            <CardTitle>User ID</CardTitle>
            <CardDescription>Your unique user identifier</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Input value={user._id} readOnly className="font-mono text-sm" />
              <Button variant="outline" size="icon" onClick={handleCopyUserId}>
                <Copy className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone - Delete Account */}
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Delete Account</CardTitle>
            <CardDescription>
              Permanently delete your account and all associated data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
              <div>
                <p className="font-medium text-sm">Delete Your Account</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  This action cannot be undone
                </p>
              </div>
              <Button variant="destructive" size="sm" disabled className="gap-2">
                <Trash2 className="size-4" />
                Delete Account
                <span className="ml-1 text-xs opacity-60">Soon</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AccountSettingsPage;
