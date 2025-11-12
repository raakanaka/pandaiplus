import { createFileRoute } from "@tanstack/react-router";
import ReviewPage from "@/components/pages/test-details/review";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/review")({
  component: ()=> (
    <LayoutTransition>
      <ReviewPage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Review Submissions | Evaly",
      },
      {
        name: "description",
        content: "Review and grade participant submissions",
      },
    ],
  }),
});
