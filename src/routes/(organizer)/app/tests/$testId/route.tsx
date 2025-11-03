import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import TestDetailsLayout from "@/components/pages/test-details-v2/layout";

const searchSchema = z.object({
  selectedSection: z.string().optional(),
});

export const Route = createFileRoute("/(organizer)/app/tests/$testId")({
  component: TestDetailsLayout,
  validateSearch: (search) => searchSchema.parse(search),
});
