import { createFileRoute } from "@tanstack/react-router";
import MonitorPage from "@/components/pages/test-details/monitor";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/monitor")({
  component: MonitorPage,
});
