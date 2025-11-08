import { createFileRoute } from "@tanstack/react-router";
import MonitorPage from "@/components/pages/test-details/monitor";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/monitor")({
  component: MonitorPage,
  head: () => ({
    meta: [
      {
        title: "Monitor Test | Evaly",
      },
      {
        name: "description",
        content: "Monitor live participants and progress",
      },
    ],
  }),
});
