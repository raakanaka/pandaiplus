import { GeneralSettings } from "./general-settings";
import { BillingSettings } from "./billing-settings";
import { MembersSettings } from "./members-settings";
import { NotificationSettings } from "./notification-settings";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate, useSearch } from "@tanstack/react-router";

const SettingsPage = () => {
  const user = useQuery(api.organizer.profile.getProfile);
  const { tab } = useSearch({ from: "/(organizer)/app/settings/" });
  const navigate = useNavigate();

  const handleTabChange = (value: string) => {
    navigate({
      to: "/app/settings",
      search: { tab: value as "general" | "billing" | "members" | "notifications" },
      replace: true,
    });
  };

  if (!user || !user.selectedOrganizationId) {
    return (
      <div className="w-full space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Settings</h1>
      </div>

      <Tabs value={tab} onValueChange={handleTabChange} className="w-full">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="mt-0">
          <GeneralSettings organizationId={user.selectedOrganizationId} />
        </TabsContent>
        <TabsContent value="billing" className="mt-0">
          <BillingSettings organizationId={user.selectedOrganizationId} />
        </TabsContent>
        <TabsContent value="members" className="mt-0">
          <MembersSettings organizationId={user.selectedOrganizationId} />
        </TabsContent>
        <TabsContent value="notifications" className="mt-0">
          <NotificationSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsPage;
