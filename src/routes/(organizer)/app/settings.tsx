import { createFileRoute } from "@tanstack/react-router";
import SettingsPage from "@/components/pages/settings";

export const Route = createFileRoute("/(organizer)/app/settings")({
  component: SettingsPage,
});
