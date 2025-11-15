import LayoutTransition from "@/components/layout/layout-transition";
import TestAttemptPage from "@/components/pages/~participants/test-attempt";
import type { Id } from "@convex/_generated/dataModel";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/(participant)/s/$testId/attempt")({
  component: RouteComponent,
  validateSearch: z.object({
    testAttemptId: z.string(),
  }),
});

function RouteComponent() {
  const { testId } = Route.useParams();
  const { testAttemptId } = Route.useSearch();

  return (
    <LayoutTransition>
      <TestAttemptPage testId={testId as Id<"test">} testAttemptId={testAttemptId as Id<"testAttempt">} />
    </LayoutTransition>
  );
}
