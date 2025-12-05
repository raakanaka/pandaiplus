import { createFileRoute } from "@tanstack/react-router";
import AnalyticsPage from "@/components/pages/test-details/analytics";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/results/")({
  component: ()=> (
    <LayoutTransition>
      <AnalyticsPage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Test Results | Evaly",
      },
      {
        name: "description",
        content: "View results and insights for your test",
      },
    ],
  }),
});
