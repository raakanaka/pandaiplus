import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/")({
  beforeLoad: ({ params }) => {
    // Default redirect to questions
    throw redirect({
      to: "/app/tests/$testId/questions",
      params: { testId: params.testId },
    });
  },
});
