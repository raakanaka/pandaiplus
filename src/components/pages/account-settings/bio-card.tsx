;

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import { toast } from "sonner";
import { useState } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

type UserProfile = FunctionReturnType<typeof api.organizer.profile.getProfile>;

interface BioCardProps {
  user: NonNullable<UserProfile>;
}

export const BioCard = ({ user }: BioCardProps) => {
  const updateProfile = useMutation(api.organizer.profile.updateProfile);
  const { handleError } = useConvexErrorHandler();
  const [isUpdating, setIsUpdating] = useState(false);
  const [bio, setBio] = useState(user.bio || "");

  const hasChanges = bio !== (user.bio || "");

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      await updateProfile({ bio });
      toast.success("Bio updated successfully");
    } catch (error) {
      handleError(error, "Failed to update bio");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setBio(user.bio || "");
  };

  return (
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
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            disabled={isUpdating}
            placeholder="Tell us a bit about yourself..."
            rows={4}
          />
        </div>
        {hasChanges && (
          <div className="flex gap-3">
            <Button onClick={handleSave} disabled={isUpdating} className="gap-2">
              {isUpdating && <CircleNotchIcon className="size-4 animate-spin" />}
              Save Changes
            </Button>
            <Button variant="outline" onClick={handleCancel} disabled={isUpdating}>
              Cancel
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
