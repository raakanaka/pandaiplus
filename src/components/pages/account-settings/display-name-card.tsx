;

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import { toast } from "sonner";
import { useState } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";

type UserProfile = FunctionReturnType<typeof api.organizer.profile.getProfile>;

interface DisplayNameCardProps {
  user: NonNullable<UserProfile>;
}

export const DisplayNameCard = ({ user }: DisplayNameCardProps) => {
  const updateProfile = useMutation(api.organizer.profile.updateProfile);
  const [isUpdating, setIsUpdating] = useState(false);
  const [name, setName] = useState(user.name || "");

  const hasChanges = name !== (user.name || "");

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      await updateProfile({ name });
      toast.success("Display name updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update display name");
      console.error("Error updating display name:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setName(user.name || "");
  };

  return (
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
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isUpdating}
            placeholder="Enter your full name"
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
