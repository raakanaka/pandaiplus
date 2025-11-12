import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import TestDetailsLayout from "@/components/pages/test-details/layout";
import LayoutTransition from "@/components/layout/layout-transition";

const searchSchema = z.object({});

export const Route = createFileRoute("/(organizer)/app/tests/$testId")({
  component: ()=> (
    <LayoutTransition className="min-h-dvh">
      <TestDetailsLayout />
    </LayoutTransition>
  ),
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
