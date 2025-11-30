import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useState } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { Skeleton } from "@/components/ui/skeleton";
import { LeaveOrganization } from "./leave-organization";
import { OrganizationLogoUpload } from "./organization-logo-upload";
import { Image } from "@/components/ui/image";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

interface GeneralSettingsProps {
  organizationId: Id<"organization">;
}

export const GeneralSettings = ({ organizationId }: GeneralSettingsProps) => {
  const { handleError } = useConvexErrorHandler();
  const organizations = useQuery(
    api.organizer.organization.getUserOrganizations
  );
  const updateOrganization = useMutation(
    api.organizer.organization.updateOrganization
  );

  const currentOrg = organizations?.find((org) => org._id === organizationId);
  const isOwner = currentOrg?.role === "owner";

  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({
    name: currentOrg?.name || "",
    type: currentOrg?.type || "",
  });

  // Update form data when organization loads
  if (currentOrg && formData.name === "" && formData.type === "") {
    setFormData({
      name: currentOrg.name,
      type: currentOrg.type,
    });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isOwner) {
      toast.error("Only organization owners can update settings");
      return;
    }

    setIsUpdating(true);
    try {
      await updateOrganization({
        organizationId,
        name: formData.name,
        type: formData.type,
      });
      toast.success("Organization updated successfully");
    } catch (error) {
      handleError(error);
    } finally {
      setIsUpdating(false);
    }
  };

  const hasChanges =
    currentOrg &&
    (formData.name !== currentOrg.name || formData.type !== currentOrg.type);

  if (!currentOrg) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-96 mt-2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Organization Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle>Organization Profile</CardTitle>
          <CardDescription>
            Update your organization's basic information
            {!isOwner && " (View only - Only owners can edit)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Organization Avatar */}
            <div className="flex items-center gap-4">
              {currentOrg.image ? (
                <Image
                  src={currentOrg.image}
                  alt={currentOrg.name}
                  width={160}
                  height={160}
                  className="rounded-lg size-20 aspect-square object-cover"
                />
              ) : (
                <Avatar className="size-20 rounded-lg">
                  <AvatarFallback className="rounded-lg bg-primary/10">
                    <BuildingsIcon className="size-8 text-primary" />
                  </AvatarFallback>
                </Avatar>
              )}
              <div className="flex-1 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Organization Logo</p>
                  <p className="text-xs text-muted-foreground mt-0.5 mb-2">
                    Recommended: Square image, max 5MB
                  </p>
                  <OrganizationLogoUpload
                    organizationId={organizationId}
                    isOwner={isOwner}
                  />
                </div>
              </div>
            </div>

            {/* Organization Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Organization Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                disabled={!isOwner || isUpdating}
                placeholder="Enter organization name"
                required
              />
            </div>

            {/* Organization Type */}
            <div className="space-y-2">
              <Label htmlFor="type">Organization Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData({ ...formData, type: value })
                }
                disabled={!isOwner || isUpdating}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select organization type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="school">School</SelectItem>
                  <SelectItem value="company">Company</SelectItem>
                  <SelectItem value="startup">Startup</SelectItem>
                  <SelectItem value="course">Course</SelectItem>
                  <SelectItem value="freelancer">Freelancer</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Organization ID */}
            <div className="space-y-2">
              <Label htmlFor="orgId">Organization ID</Label>
              <Input
                id="orgId"
                value={currentOrg._id}
                readOnly
                className="font-mono text-sm bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                Your unique organization identifier
              </p>
            </div>

            {/* Submit Button */}
            {isOwner && (
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={!hasChanges || isUpdating}
                  className="gap-2"
                >
                  {isUpdating && <CircleNotchIcon className="size-4 animate-spin" />}
                  Save Changes
                </Button>
                {hasChanges && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setFormData({
                        name: currentOrg.name,
                        type: currentOrg.type,
                      })
                    }
                    disabled={isUpdating}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Danger Zone Card */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Irreversible actions that affect your organization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Leave Organization */}
          <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
            <div>
              <p className="font-medium text-sm">Leave Organization</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Remove yourself from this organization
              </p>
            </div>
            <LeaveOrganization
              organizationId={organizationId}
              organizationName={currentOrg.name}
            />
          </div>

          {/* Delete Organization (Owner only) */}
          {isOwner && (
            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
              <div>
                <p className="font-medium text-sm">Delete Organization</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Permanently delete this organization and all associated data
                </p>
              </div>
              <Button variant="destructive" size="sm" disabled>
                Delete
                <span className="ml-2 text-xs opacity-60">Soon</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
