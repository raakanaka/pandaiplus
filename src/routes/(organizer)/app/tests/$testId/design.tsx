import { createFileRoute } from "@tanstack/react-router";
import DesignPage from "@/components/pages/test-details-v2/design";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/design")({
  component: DesignPage,
});
