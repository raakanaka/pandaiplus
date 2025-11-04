import { createFileRoute } from "@tanstack/react-router";
import AccessPage from "@/components/pages/test-details/access";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/access")({
  component: AccessPage,
});
