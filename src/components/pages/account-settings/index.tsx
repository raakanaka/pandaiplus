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

export default AccountSettingsPage;
