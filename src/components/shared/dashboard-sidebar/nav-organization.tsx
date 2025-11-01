"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";

export const NavOrganization = () => {
  const isMobile = useIsMobile();
  const user = useQuery(api.organizer.profile.getProfile);

  const org = user?.organization

  if (!user) {
    return <Skeleton className="h-12 w-full" />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" rounded={false} className="pl-1.5">
          <Avatar className="size-6 rounded-lg">
            {org?.image ? (
              <AvatarImage src={org?.image} alt="User" asChild>
                <img src={org?.image} alt="User" width={50} height={50} />
              </AvatarImage>
            ) : (
              <AvatarFallback className="rounded-lg bg-foreground/10">
                {org?.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
          <span className="text-xs">{org?.name || "N/A"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
        side={"bottom"}
      >
        <DropdownMenuLabel>Will be available soon</DropdownMenuLabel>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
