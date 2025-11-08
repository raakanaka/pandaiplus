import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import TestDetailsLayout from "@/components/pages/test-details/layout";

const searchSchema = z.object({});

export const Route = createFileRoute("/(organizer)/app/tests/$testId")({
  component: TestDetailsLayout,
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      {
        title: "Test Details | Evaly",
      },
      {
        name: "description",
        content: "Manage and monitor your test",
      },
    ],
  }),
});
