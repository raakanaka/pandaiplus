import { createFileRoute } from "@tanstack/react-router";
import QuestionsPage from "@/components/pages/test-details/questions";
import { z } from "zod";
import LayoutTransition from "@/components/layout/layout-transition";

const questionsSearchSchema = z.object({
  selectedSectionId: z.string().optional(),
});

export const Route = createFileRoute("/(organizer)/app/tests/$testId/questions")({
  component: ()=> (
    <LayoutTransition>
      <QuestionsPage />
    </LayoutTransition>
  ),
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
