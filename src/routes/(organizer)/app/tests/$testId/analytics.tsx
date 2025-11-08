import { createFileRoute } from "@tanstack/react-router";
import AnalyticsPage from "@/components/pages/test-details/analytics";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/analytics")({
  component: AnalyticsPage,
  head: () => ({
    meta: [
      {
        title: "Test Analytics | Evaly",
      },
      {
        name: "description",
        content: "View analytics and insights for your test",
      },
    ],
  }),
});
