import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarCard } from "./avatar-card";
import { DisplayNameCard } from "./display-name-card";
import { EmailCard } from "./email-card";
import { PhoneCard } from "./phone-card";
import { BioCard } from "./bio-card";
import { DefaultOrganizationCard } from "./default-organization-card";
import { UserIdCard } from "./user-id-card";
import { DeleteAccountCard } from "./delete-account-card";
import { useAuthActions } from "@convex-dev/auth/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { SignOutIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";

const AccountSettingsPage = ({
  className,
  role,
}: {
  className?: string;
  role: "organizer" | "participant";
}) => {
  const user = useQuery(api.organizer.profile.getProfile);

  if (!user) {
    return (
      <div className={cn("w-full space-y-6 max-w-2xl mx-auto", className)}>
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-6 max-w-2xl mx-auto", className)}>
      <div className="flex justify-between">
        <h1 className="text-2xl font-medium tracking-tight">Account</h1>
      </div>

      <div className="space-y-6">
        <AvatarCard user={user} />
        <DisplayNameCard user={user} />
        <EmailCard user={user} />
        <PhoneCard user={user} />
        <BioCard user={user} />
        {role === "organizer" ? <DefaultOrganizationCard user={user} /> : null}
        <UserIdCard user={user} />
        {role === "organizer" ? <DeleteAccountCard /> : null}
      </div>
    </div>
  );
};

const LogoutButton = () => {
  const { signOut } = useAuthActions();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={"secondary"}>
          <SignOutIcon />
          Log out
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Log out</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to log out?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => signOut()}>
            Log out
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AccountSettingsPage;
