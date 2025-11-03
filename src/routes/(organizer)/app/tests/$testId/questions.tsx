import { createFileRoute } from "@tanstack/react-router";
import QuestionsPage from "@/components/pages/test-details-v2/questions";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/questions")({
  component: QuestionsPage,
});
