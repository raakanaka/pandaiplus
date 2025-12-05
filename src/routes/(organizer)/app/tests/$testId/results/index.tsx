import { createFileRoute } from "@tanstack/react-router";
import ResultsPage from "@/components/pages/test-details/results";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/results/")({
  component: ()=> (
    <LayoutTransition>
      <ResultsPage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Test Results | Evaly",
      },
      {
        name: "description",
        content: "View results and insights for your test",
      },
    ],
  }),
});
