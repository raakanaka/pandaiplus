import { createFileRoute } from "@tanstack/react-router";
import ShareAccessPage from "@/components/pages/test-details/share-access";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/share")({
  component: ()=> (
    <LayoutTransition>
      <ShareAccessPage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Share & Access | Evaly",
      },
      {
        name: "description",
        content: "Share your test and manage access controls",
      },
    ],
  }),
});
