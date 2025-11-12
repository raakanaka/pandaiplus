import { createFileRoute } from "@tanstack/react-router";
import MonitorPage from "@/components/pages/test-details/monitor";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/monitor")({
  component: ()=> (
    <LayoutTransition>
      <MonitorPage />
    </LayoutTransition>
  ),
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
