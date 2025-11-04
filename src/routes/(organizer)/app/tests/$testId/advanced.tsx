import { createFileRoute } from "@tanstack/react-router";
import AdvancedPage from "@/components/pages/test-details/advanced";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/advanced")({
  component: AdvancedPage,
});
