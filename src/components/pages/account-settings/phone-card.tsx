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
import { PhoneIcon } from "@phosphor-icons/react/dist/csr/Phone";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

type UserProfile = FunctionReturnType<typeof api.organizer.profile.getProfile>;

interface PhoneCardProps {
  user: NonNullable<UserProfile>;
}

export const PhoneCard = ({ user }: PhoneCardProps) => {
  const updateProfile = useMutation(api.organizer.profile.updateProfile);
  const { handleError } = useConvexErrorHandler();
  const [isUpdating, setIsUpdating] = useState(false);
  const [phone, setPhone] = useState(user.phone || "");

  const hasChanges = phone !== (user.phone || "");

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      await updateProfile({ phone });
      toast.success("Phone number updated successfully");
    } catch (error) {
      handleError(error, "Failed to update phone number");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setPhone(user.phone || "");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Phone Number</CardTitle>
        <CardDescription>Optional phone number for account recovery</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <div className="relative">
            <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={isUpdating}
              placeholder="+1 (555) 000-0000"
              className="pl-10"
            />
          </div>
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
