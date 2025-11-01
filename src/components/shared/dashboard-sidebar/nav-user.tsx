"use client";

import {
  LogOut,
  Home,
  User,
  Building2,
  Settings,
} from "lucide-react";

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

export const NavUser = () => {
  const user = useQuery(api.organizer.profile.getProfile);
  const { signOut } = useAuthActions();
  const navigate = useNavigate();

  if (!user) {
    return <Skeleton className="h-12 w-full" />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size={"icon"}>
          <img
            src={user?.image}
            alt="User"
            width={32}
            height={32}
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
                <img
                  src={user?.image}
                  alt="User"
                  width={32}
                  height={32}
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
        <DropdownMenuItem onClick={() => navigate({ to: "/app/profile" })}>
          <User className="size-3.5 mr-1" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/" })}>
          <Building2 className="size-3.5 mr-1" />
          Organization
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/app/settings" })}>
          <Settings className="size-3.5 mr-1" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/app" })}>
          <Home className="size-3.5 mr-1" />
          Home
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            signOut();
          }}
        >
          <LogOut className="size-3.5 mr-1" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
