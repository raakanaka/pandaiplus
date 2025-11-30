import { createFileRoute } from "@tanstack/react-router";
import SharePage from "@/components/pages/test-details/share";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/share")({
  component: ()=> (
    <LayoutTransition>
      <SharePage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Share Test | Evaly",
      },
      {
        name: "description",
        content: "Share your test with participants",
      },
    ],
  }),
});
