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
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { IdentificationCardIcon } from "@phosphor-icons/react/dist/csr/IdentificationCard";
import { Skeleton } from "@/components/ui/skeleton";
import { LeaveOrganization } from "./leave-organization";
import { DeleteOrganization } from "./delete-organization";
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
      <div className="space-y-6 max-w-4xl">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Organization Profile Card */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <GearIcon className="size-4 text-primary" weight="fill" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Organization Profile</h3>
              <p className="text-xs text-muted-foreground">
                Update your organization's basic information
                {!isOwner && " (View only)"}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Organization Avatar */}
          <div className="flex items-center gap-4">
            {currentOrg.image ? (
              <Image
                src={currentOrg.image}
                alt={currentOrg.name}
                width={160}
                height={160}
                className="rounded-xl size-20 aspect-square object-cover"
              />
            ) : (
              <Avatar className="size-20 rounded-xl">
                <AvatarFallback className="rounded-xl bg-primary/10">
                  <BuildingsIcon className="size-8 text-primary" />
                </AvatarFallback>
              </Avatar>
            )}
            <div className="flex-1">
              <p className="text-sm font-medium mb-1">Organization Logo</p>
              <p className="text-xs text-muted-foreground mb-3">
                Recommended: Square image, max 5MB
              </p>
              <OrganizationLogoUpload
                organizationId={organizationId}
                isOwner={isOwner}
              />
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
              className="rounded-xl"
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
              <SelectTrigger id="type" className="rounded-xl">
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
            <Label htmlFor="orgId" className="flex items-center gap-2">
              <IdentificationCardIcon className="size-4" />
              Organization ID
            </Label>
            <Input
              id="orgId"
              value={currentOrg._id}
              readOnly
              className="font-mono text-sm bg-muted rounded-xl"
            />
            <p className="text-xs text-muted-foreground">
              Your unique organization identifier
            </p>
          </div>

          {/* Submit Button */}
          {isOwner && (
            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={!hasChanges || isUpdating}
                loading={isUpdating}
                loadingText="Saving..."
              >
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
      </div>

      {/* Danger Zone Card */}
      <div className="rounded-2xl border border-red-500/30 bg-card overflow-hidden">
        <div className="p-4 border-b border-red-500/20">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-red-500/10 flex items-center justify-center">
              <WarningIcon className="size-4 text-red-500" weight="fill" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-red-500">Danger Zone</h3>
              <p className="text-xs text-muted-foreground">
                Irreversible actions that affect your organization
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {/* Leave Organization */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-red-500/20 bg-red-500/5">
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
            <div className="flex items-center justify-between p-4 rounded-xl border border-red-500/20 bg-red-500/5">
              <div>
                <p className="font-medium text-sm">Delete Organization</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Permanently delete this organization and all data
                </p>
              </div>
              <DeleteOrganization
                organizationId={organizationId}
                organizationName={currentOrg.name}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
