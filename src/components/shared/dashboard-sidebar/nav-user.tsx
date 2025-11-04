;

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { useNavigate } from "@tanstack/react-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";

export const NavUser = () => {
  const user = useQuery(api.organizer.profile.getProfile);
  const { signOut } = useAuthActions();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Button variant="outline" size="icon" disabled>
        <Skeleton className="size-8 rounded-full" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size={"icon"} rounded>
          <Image
            src={user?.image || ""}
            alt="User"
            width={60}
            height={60}
            className="rounded-full object-cover size-8"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
        side={"bottom"}
      >
        <DropdownMenuLabel className="flex flex-row gap-3">
          <Avatar className="size-8 rounded-full">
            {user?.image ? (
              <AvatarImage src={user?.image} alt="User" asChild>
                <Image
                  src={user?.image}
                  alt="User"
                  width={60}
                  height={60}
                  className="rounded-full size-8 object-cover"
                />
              </AvatarImage>
            ) : (
              <AvatarFallback>
                {user?.email?.charAt(0).toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">
              {user?.name || "N/A"}
            </span>
            <span className="text-xs text-muted-foreground">
              {user?.email || "N/A"}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/app" })}>
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/app/account" })}>
          Account Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/" })}>
          Home Page
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            signOut();
          }}
        >
          Log out
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="opacity-100">
          <div className="flex items-center justify-between w-full">
            <span>Upgrade to Pro</span>
            <span className="text-xs text-muted-foreground">Soon</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
