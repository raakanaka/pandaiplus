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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@convex/_generated/api";
import { useQuery } from "convex-helpers/react/cache";
import { GearSixIcon } from "@phosphor-icons/react/dist/csr/GearSix";
import { useTheme } from "@/components/theme-provider";
import { useAuthActions } from "@convex-dev/auth/react";
import { SunIcon } from "@phosphor-icons/react/dist/csr/Sun";
import { MoonIcon } from "@phosphor-icons/react/dist/csr/Moon";
import { MonitorIcon } from "@phosphor-icons/react/dist/csr/Monitor";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { SignOutIcon } from "@phosphor-icons/react/dist/csr/SignOut";
import { LockSimpleIcon } from "@phosphor-icons/react/dist/csr/LockSimple";
import AccountSettingsDrawer from "./account-settings-drawer";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const Account = () => {
  const user = useQuery(api.participant.profile.getProfile);
  const { theme, setTheme } = useTheme();
  const { signOut } = useAuthActions();
  const [showAccountSettingsDrawer, setShowAccountSettingsDrawer] =
    useState(false);
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);

  if (!user) {
    return <Spinner />;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Avatar className="size-8 rounded-full">
            <AvatarImage src={user?.image} alt="User" asChild>
              {user.image ? (
                <Image
                  src={user?.image}
                  alt="User"
                  width={60}
                  height={60}
                  className="rounded-full size-8 object-cover"
                />
              ) : null}
            </AvatarImage>
            <AvatarFallback className="rounded-full">
              {user?.email?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
          side={"bottom"}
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
          <DropdownMenuItem onClick={() => setShowAccountSettingsDrawer(true)}>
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
            <LockSimpleIcon className="size-4" />
            <div className="flex items-center justify-between w-full">
              <span>Ask for Support</span>
              <span className="text-xs text-muted-foreground">Soon</span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              setShowSignOutDialog(true);
            }}
          >
            <SignOutIcon className="size-4" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
        <AccountSettingsDrawer
          open={showAccountSettingsDrawer}
          onOpenChange={setShowAccountSettingsDrawer}
        />
      </DropdownMenu>

      <Dialog open={showSignOutDialog} onOpenChange={setShowSignOutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign Out?</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out? If you are in the middle of a
              test, your answers will be saved automatically.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setShowSignOutDialog(false)}
            >
              Cancel
            </Button>
            <Button onClick={() => signOut()}>Sign Out</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Account;
