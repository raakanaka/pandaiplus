import { createFileRoute } from "@tanstack/react-router";
import SharePage from "@/components/pages/test-details-v2/share";

export const Route = createFileRoute("/(organizer)/app/tests/$testId/share")({
  component: SharePage,
});
