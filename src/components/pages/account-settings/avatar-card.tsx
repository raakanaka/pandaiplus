"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileImageUpload } from "@/components/shared/profile-image-upload";
import { api } from "@convex/_generated/api";
import type { FunctionReturnType } from "convex/server";

type UserProfile = FunctionReturnType<typeof api.organizer.profile.getProfile>;

interface AvatarCardProps {
  user: NonNullable<UserProfile>;
}

export const AvatarCard = ({ user }: AvatarCardProps) => {

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-6 mb-2">
          <div className="flex-1">
          <CardTitle className="mb-2">Avatar</CardTitle>
          <p className="text-sm text-muted-foreground">This is your avatar.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Click on the avatar to upload a custom one from your files.
            </p>
          </div>
          <div className="shrink-0">
            <ProfileImageUpload
              value={user.image}
              name={user.name}
              className="items-end"
            />
          </div>
        </div>
      </CardHeader>
    </Card>
  );
};
