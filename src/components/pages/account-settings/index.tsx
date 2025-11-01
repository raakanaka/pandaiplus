"use client";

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

const AccountSettingsPage = () => {
  const user = useQuery(api.organizer.profile.getProfile);

  if (!user) {
    return (
      <div className="w-full space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your personal account settings and preferences
        </p>
      </div>

      <div className="space-y-6">
        <AvatarCard user={user} />
        <DisplayNameCard user={user} />
        <EmailCard user={user} />
        <PhoneCard user={user} />
        <BioCard user={user} />
        <DefaultOrganizationCard user={user} />
        <UserIdCard user={user} />
        <DeleteAccountCard />
      </div>
    </div>
  );
};

export default AccountSettingsPage;
