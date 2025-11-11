import { GeneralSettings } from "./general-settings";
import { MembersSettings } from "./members-settings";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SettingsPage = () => {
  const user = useQuery(api.organizer.profile.getProfile);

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
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Settings</h1>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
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
