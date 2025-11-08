import { createFileRoute } from "@tanstack/react-router";
import SettingsPage from "@/components/pages/test-details/settings";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/settings")({
  component: SettingsPage,
  head: () => ({
    meta: [
      {
        title: "Test Settings | Evaly",
      },
      {
        name: "description",
        content: "Configure settings for your test",
      },
    ],
  }),
});
