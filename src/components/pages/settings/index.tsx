"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Users } from "lucide-react";
import { GeneralSettings } from "./general-settings";
import { MembersSettings } from "./members-settings";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";

const SettingsPage = () => {
  const user = useQuery(api.organizer.profile.getProfile);

  if (!user || !user.selectedOrganizationId) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your organization settings and team members
        </p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="general" className="gap-2">
            <Building2 className="size-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-2">
            <Users className="size-4" />
            Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <GeneralSettings organizationId={user.selectedOrganizationId} />
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          <MembersSettings organizationId={user.selectedOrganizationId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsPage;
