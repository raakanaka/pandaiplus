import { createFileRoute } from "@tanstack/react-router";
import QuestionsPage from "@/components/pages/test-details-v2/questions";
import { z } from "zod";

const questionsSearchSchema = z.object({
  selectedSectionId: z.string().optional(),
});

export const Route = createFileRoute("/(organizer)/app/tests/$testId/questions")({
  component: QuestionsPage,
  validateSearch: questionsSearchSchema,
});
