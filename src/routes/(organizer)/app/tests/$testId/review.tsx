import { createFileRoute } from "@tanstack/react-router";
import ReviewPage from "@/components/pages/test-details-v2/review";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/review")({
  component: ReviewPage,
});
