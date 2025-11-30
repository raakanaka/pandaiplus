import { createFileRoute } from "@tanstack/react-router";
import SettingsPage from "@/components/pages/test-details/settings";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/settings")({
  component: ()=> (
    <LayoutTransition>
      <SettingsPage />
    </LayoutTransition>
  ),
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
