;

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import { toast } from "sonner";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";

type UserProfile = FunctionReturnType<typeof api.organizer.profile.getProfile>;

interface UserIdCardProps {
  user: NonNullable<UserProfile>;
}

export const UserIdCard = ({ user }: UserIdCardProps) => {
  const handleCopy = () => {
    if (user._id) {
      navigator.clipboard.writeText(user._id);
      toast.success("User ID copied to clipboard");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>User ID</CardTitle>
        <CardDescription>Your unique user identifier</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3">
          <Input value={user._id} readOnly className="font-mono text-sm" />
          <Button variant="outline" size="icon" onClick={handleCopy}>
            <CopyIcon className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
