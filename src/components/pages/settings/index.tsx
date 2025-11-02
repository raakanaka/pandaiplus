import { Button } from "@/components/ui/button";
import { GeneralSettings } from "./general-settings";
import { MembersSettings } from "./members-settings";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { LockIcon, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SettingsPage = () => {
  const user = useQuery(api.organizer.profile.getProfile);
  const navigate = useNavigate({ from: "/app/settings" });
  const { tab } = useSearch({ from: "/(organizer)/app/settings" });

  if (!user || !user.selectedOrganizationId) {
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
        <h1 className="text-2xl font-medium tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your organization settings and team members
        </p>
      </div>

      <div className="flex flex-row gap-6">
        {/* Sidebar */}
        <aside className="flex flex-col gap-1 w-48">
          <Button className="mb-2 justify-start w-max" variant={"outline"} rounded={false} disabled>
            <LockIcon /> New Team
          </Button>
          <Button
            variant={tab === "general" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            onClick={() => navigate({ search: { tab: "general" } })}
          >
            General
          </Button>
          <Button
            variant={tab === "members" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            onClick={() => navigate({ search: { tab: "members" } })}
          >
            Members
          </Button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 space-y-4">
          {tab === "general" && (
            <GeneralSettings organizationId={user.selectedOrganizationId} />
          )}
          {tab === "members" && (
            <MembersSettings organizationId={user.selectedOrganizationId} />
          )}
        </main>
      </div>
    </div>
  );
};

export default SettingsPage;
