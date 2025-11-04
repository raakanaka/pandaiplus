import { createFileRoute } from "@tanstack/react-router";
import AnalyticsPage from "@/components/pages/test-details/analytics";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/analytics")({
  component: AnalyticsPage,
});
