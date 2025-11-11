import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { useNavigate } from "@tanstack/react-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { Skeleton } from "@/components/ui/skeleton";
import { Image } from "@/components/ui/image";
import { CaretUpDownIcon } from "@phosphor-icons/react/dist/csr/CaretUpDown";
import { SignOutIcon } from "@phosphor-icons/react/dist/csr/SignOut";
import { GearSixIcon } from "@phosphor-icons/react/dist/csr/GearSix";
import { HouseIcon } from "@phosphor-icons/react/dist/csr/House";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { MoonIcon } from "@phosphor-icons/react/dist/csr/Moon";
import { SunIcon } from "@phosphor-icons/react/dist/csr/Sun";
import { MonitorIcon } from "@phosphor-icons/react/dist/csr/Monitor";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { useTheme } from "@/components/theme-provider";

export const SidebarUser = () => {
  const user = useQuery(api.organizer.profile.getProfile);
  const { signOut } = useAuthActions();
  const navigate = useNavigate();
  const { isMobile } = useSidebar();
  const { theme, setTheme } = useTheme();

  if (!user) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" disabled>
            <Skeleton className="size-8 rounded-full" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-2 w-16" />
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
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
                  <AvatarFallback className="rounded-full">
                    {user?.email?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {user?.name || "N/A"}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {user?.email || "N/A"}
                </span>
              </div>
              <CaretUpDownIcon className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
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
                    <AvatarFallback className="rounded-full">
                      {user?.email?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {user?.name || "N/A"}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user?.email || "N/A"}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate({ to: "/app" })}>
              <HouseIcon className="size-4" />
              Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate({ to: "/app/account" })}>
              <GearSixIcon className="size-4" />
              Account Settings
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <SunIcon className="size-4 scale-100 dark:scale-0" />
                <MoonIcon className="absolute size-4 scale-0 dark:scale-100" />
                Theme
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <SunIcon className="size-4" />
                  Light
                  {theme === "light" && <CheckIcon className="ml-auto size-4" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <MoonIcon className="size-4" />
                  Dark
                  {theme === "dark" && <CheckIcon className="ml-auto size-4" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <MonitorIcon className="size-4" />
                  System
                  {theme === "system" && <CheckIcon className="ml-auto size-4" />}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled className="opacity-100">
              <SparkleIcon className="size-4" />
              <div className="flex items-center justify-between w-full">
                <span>Upgrade to Pro</span>
                <span className="text-xs text-muted-foreground">Soon</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                signOut();
              }}
            >
              <SignOutIcon className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
