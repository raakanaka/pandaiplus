import LoadingScreen from "@/components/shared/loading-screen";
import { lazyRouteComponent, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const searchSchema = z.object({
  testId: z.string().optional(),
  selectedSectionId: z.string().optional(),
  questionId: z.string().catch(""),
  bankId: z.string().optional(),
});

export const Route = createFileRoute("/(organizer)/app/questions/details")({
  component: lazyRouteComponent(
    () => import("@/components/pages/question-details")
  ),
  head: () => ({
    meta: [
      {
        title: "Question Editor | Evaly",
      },
      {
        name: "description",
        content: "Create and edit questions for your tests",
      },
    ],
  }),
  pendingComponent: LoadingScreen,
  validateSearch: (search) => searchSchema.parse(search),
});
