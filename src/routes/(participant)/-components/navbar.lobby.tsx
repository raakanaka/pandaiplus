import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";
import UpdateProfile from "./update-profile";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useParams } from "@tanstack/react-router";
import usePresence from "@/hooks/presence/use-presence";

const NavbarLobby = ({ user }: { user: DataModel["users"]["document"] }) => {
  const { testId } = useParams({
    from: "/(participant)/s/$testId/",
  });
  const { updateData } = usePresence(testId as Id<"test">, user._id, {});

  useEffect(() => {
    updateData({
      data: {
        testId: testId as Id<"test">,
        testSectionId: undefined,
      },
    });
  }, [testId]);

  return (
    <div className="flex flex-row justify-end items-center h-14 px-4 sm:px-6 fixed top-0 w-full bg-background/80 backdrop-blur-lg z-10">
      <div className="flex flex-row items-center gap-2">
        <AccountDropdown user={user} />
      </div>
    </div>
  );
};

export const AccountDropdown = ({
  user,
}: {
  user: DataModel["users"]["document"];
}) => {
  const [openProfileDialog, setOpenProfileDialog] = useState(false);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-none rounded-full">
        <Avatar className="h-8 w-8">
          <AvatarImage src={user?.image} />
          <AvatarFallback className="text-xs bg-primary/10">{user?.name?.charAt(0)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" className="w-48 sm:w-56">
        <DropdownMenuLabel className="text-xs sm:text-sm">My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setOpenProfileDialog(true)} className="text-xs sm:text-sm">
          Update Profile
        </DropdownMenuItem>
        <DropdownMenuItem className="text-xs sm:text-sm">Logout</DropdownMenuItem>
      </DropdownMenuContent>
      <UpdateProfile
        open={openProfileDialog}
        onClose={() => setOpenProfileDialog(false)}
      />
    </DropdownMenu>
  );
};

export default NavbarLobby;
