import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import SettingsPage from "@/components/pages/settings";
import LayoutTransition from "@/components/layout/layout-transition";

const settingsSearchSchema = z.object({
  tab: z.enum(["general", "members"]).default("general"),
});

export const Route = createFileRoute('/(organizer)/app/settings/')({
  component: ()=> <LayoutTransition className="container max-w-screen-md"><SettingsPage /></LayoutTransition>,
  validateSearch: settingsSearchSchema,
  head: () => ({
    meta: [
      {
        title: "Organization Settings | Evaly",
      },
      {
        name: "description",
        content: "Manage your organization settings and members",
      },
    ],
  }),
})