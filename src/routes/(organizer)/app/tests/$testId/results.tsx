import { createFileRoute } from "@tanstack/react-router";
import AnalyticsPage from "@/components/pages/test-details/analytics";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/results")({
  component: AnalyticsPage,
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
