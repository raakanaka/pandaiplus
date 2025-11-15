import LayoutTransition from "@/components/layout/layout-transition";
import { createFileRoute } from "@tanstack/react-router";
import LandingTest from "@/components/pages/~participants/landing-test";
import type { Id } from "@convex/_generated/dataModel";

export const Route = createFileRoute("/(participant)/s/$testId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const testId = Route.useParams().testId;
  return (
    <LayoutTransition className="min-h-dvh">
      <LandingTest testId={testId as Id<"test">} />
    </LayoutTransition>
  );
};
