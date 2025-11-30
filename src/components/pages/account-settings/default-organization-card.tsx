;

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

type UserProfile = FunctionReturnType<typeof api.organizer.profile.getProfile>;

interface DefaultOrganizationCardProps {
  user: NonNullable<UserProfile>;
}

export const DefaultOrganizationCard = ({ user }: DefaultOrganizationCardProps) => {
  const organizations = useQuery(api.organizer.organization.getUserOrganizations);
  const switchOrganization = useMutation(api.organizer.organization.switchOrganization);
  const { handleError } = useConvexErrorHandler();

  const handleChange = async (value: string) => {
    try {
      await switchOrganization({ organizationId: value as Id<"organization"> });
      toast.success("Default organization updated");
    } catch (error) {
      handleError(error, "Failed to update default organization");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Default Organization</CardTitle>
        <CardDescription>The organization you'll see when you first log in</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label htmlFor="defaultOrg">Default Organization</Label>
          <Select value={user.selectedOrganizationId || ""} onValueChange={handleChange}>
            <SelectTrigger id="defaultOrg">
              <SelectValue placeholder="Select default organization" />
            </SelectTrigger>
            <SelectContent>
              {organizations?.map((org) => (
                <SelectItem key={org._id} value={org._id}>
                  <div className="flex items-center gap-2">
                    <BuildingsIcon className="size-4" />
                    {org.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};
