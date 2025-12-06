import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CaretUpDownIcon } from "@phosphor-icons/react/dist/csr/CaretUpDown";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { toast } from "sonner";
import type { Id } from "@convex/_generated/dataModel";
import { Image } from "@/components/ui/image";
import { DialogCreateOrganization } from "@/components/shared/dialog-create-organization";

export const NavOrganization = () => {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const user = useQuery(api.organizer.profile.getProfile);
  const organizations = useQuery(
    api.organizer.organization.getUserOrganizations
  );
  const switchOrganization = useMutation(
    api.organizer.organization.switchOrganization
  );

  const currentOrg = user?.organization;

  const handleSwitchOrganization = async (
    organizationId: Id<"organization">
  ) => {
    if (organizationId === user?.selectedOrganizationId) {
      return; // Already selected
    }

    try {
      await switchOrganization({ organizationId });
      toast.success("Switched organization successfully");
    } catch (error) {
      toast.error("Failed to switch organization");
      console.error("Error switching organization:", error);
    }
  };

  if (!user || !organizations) {
    return (
      <Button variant="outline" rounded={false} className="px-1.5" disabled>
        <Skeleton className="size-6 rounded-sm" />
        <Skeleton className="h-3 w-20 flex-1" />
        <CaretUpDownIcon className="size-4 text-muted-foreground" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          rounded={false}
          className="px-1.5 justify-start w-full"
        >
          <Avatar className="size-5 rounded-sm">
            {currentOrg?.image ? (
              <AvatarImage src={currentOrg?.image} alt="Organization" asChild>
                <Image
                  src={currentOrg?.image}
                  alt="Organization"
                  width={38}
                  height={38}
                  className="rounded-sm"
                />
              </AvatarImage>
            ) : (
              <AvatarFallback className="rounded-sm bg-foreground/10">
                {currentOrg?.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
          <span className="text-xs truncate text-star max-w-32">
            {currentOrg?.name || "N/A"} 
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-sm"
        side={"bottom"}
        align="start"
      >
        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
          Organizations
        </DropdownMenuLabel>
        <DropdownMenuGroup>
          {organizations.map((org) => (
            <DropdownMenuItem
              key={org._id}
              onClick={() => handleSwitchOrganization(org._id)}
              className="gap-2"
            >
              <Avatar className="size-6 rounded-sm">
                {org.image ? (
                  <AvatarImage src={org.image} alt={org.name} asChild>
                    <Image
                      src={org.image}
                      alt={org.name}
                      width={38}
                      height={38}
                      className="rounded-sm"
                    />
                  </AvatarImage>
                ) : (
                  <AvatarFallback className="rounded-sm bg-foreground/10 text-xs">
                    {org.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-sm truncate">{org.name}</span>
                <span className="text-xs text-muted-foreground capitalize">
                  {org.role}
                </span>
              </div>
              {org._id === user?.selectedOrganizationId && (
                <CheckIcon className="size-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="gap-2"
          onSelect={() => setCreateDialogOpen(true)}
        >
          <PlusIcon className="size-4" />
          <span>Create Organization</span>
        </DropdownMenuItem>
      </DropdownMenuContent>

      <DialogCreateOrganization
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </DropdownMenu>
  );
};
