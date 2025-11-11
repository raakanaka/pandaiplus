;

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";

type UserProfile = FunctionReturnType<typeof api.organizer.profile.getProfile>;

interface EmailCardProps {
  user: NonNullable<UserProfile>;
}

export const EmailCard = ({ user }: EmailCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Email Address</CardTitle>
        <CardDescription>Your email address used for login and notifications</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
          <EnvelopeIcon className="size-5 text-muted-foreground" />
          <div className="flex-1">
            <p className="text-sm font-medium">{user.email || "No email"}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Managed by your Google account
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
