import { createFileRoute } from "@tanstack/react-router";
import ParticipantDetailPage from "@/components/pages/test-details/participant-detail";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute(
  "/(organizer)/app/tests/$testId/results/$participantId"
)({
  component: () => (
    <LayoutTransition>
      <ParticipantDetailPage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Participant Result | Evaly",
      },
      {
        name: "description",
        content: "View detailed results for this participant",
      },
    ],
  }),
});
