import { createFileRoute } from "@tanstack/react-router";
import AccessPage from "@/components/pages/test-details/access";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/access")({
  component: ()=> (
    <LayoutTransition>
      <AccessPage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Test Access | Evaly",
      },
      {
        name: "description",
        content: "Manage access control for your test",
      },
    ],
  }),
});
