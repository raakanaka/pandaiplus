import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import SettingsPage from "@/components/pages/settings";

const settingsSearchSchema = z.object({
  tab: z.enum(["general", "members"]).default("general"),
});

export const Route = createFileRoute("/(organizer)/app/settings")({
  component: SettingsPage,
  validateSearch: settingsSearchSchema,
});
