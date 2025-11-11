import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import SettingsPage from "@/components/pages/settings";

const settingsSearchSchema = z.object({
  tab: z.enum(["general", "members"]).default("general"),
});

export const Route = createFileRoute('/(organizer)/app/settings/')({
  component: ()=> <div className="container max-w-screen-md"><SettingsPage /></div>,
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