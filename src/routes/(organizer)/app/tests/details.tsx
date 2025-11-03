import TestsDetails from "@/components/pages/test-details";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const searchSchema = z.object({
  testId: z.string().catch(""),
  tab: z
    .enum([
      "questions",
      "settings",
      "design",
      "access",
      "advanced",
      "monitor",
      "review",
      "analytics"
    ]).default("questions"),
  selectedSection: z.string().optional(),
});

export const Route = createFileRoute("/(organizer)/app/tests/details")({
  component: TestsDetails,
  validateSearch: (search) => searchSchema.parse(search),
});
