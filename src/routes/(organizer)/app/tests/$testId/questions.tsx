import { createFileRoute } from "@tanstack/react-router";
import QuestionsPage from "@/components/pages/test-details/questions";
import { z } from "zod";

const questionsSearchSchema = z.object({
  selectedSectionId: z.string().optional(),
});

export const Route = createFileRoute("/(organizer)/app/tests/$testId/questions")({
  component: QuestionsPage,
  validateSearch: questionsSearchSchema,
  head: () => ({
    meta: [
      {
        title: "Questions | Evaly",
      },
      {
        name: "description",
        content: "Manage questions and sections for your test",
      },
    ],
  }),
});
