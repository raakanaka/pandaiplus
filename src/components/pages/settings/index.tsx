"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GeneralSettings } from "./general-settings";
import { MembersSettings } from "./members-settings";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";

const SettingsPage = () => {
  const user = useQuery(api.organizer.profile.getProfile);
  const [activeSection, setActiveSection] = useState<"general" | "members">("general");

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
        {/* Main Content */}
        <main className="flex-1 space-y-4">
          {activeSection === "general" && (
            <GeneralSettings organizationId={user.selectedOrganizationId} />
          )}
          {activeSection === "members" && (
            <MembersSettings organizationId={user.selectedOrganizationId} />
          )}
        </main>

          {/* Sidebar */}
          <aside className="flex flex-col gap-1 w-48">
          <Button
            variant={activeSection === "general" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            onClick={() => setActiveSection("general")}
          >
            General
          </Button>
          <Button
            variant={activeSection === "members" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            onClick={() => setActiveSection("members")}
          >
            Members
          </Button>
        </aside>

      </div>
    </div>
  );
};

export default SettingsPage;
