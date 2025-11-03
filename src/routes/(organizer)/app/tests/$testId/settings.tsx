import { createFileRoute } from "@tanstack/react-router";
import SettingsPage from "@/components/pages/test-details-v2/settings";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/settings")({
  component: SettingsPage,
});
