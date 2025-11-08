import { createFileRoute } from "@tanstack/react-router";
import ReviewPage from "@/components/pages/test-details/review";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/review")({
  component: ReviewPage,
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
