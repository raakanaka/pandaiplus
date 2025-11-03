import { createFileRoute } from "@tanstack/react-router";
import CreateTestPage from "@/components/pages/create-test";

export const Route = createFileRoute("/(organizer)/app/tests/create")({
  component: CreateTestPage,
});
