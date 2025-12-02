import HomePage from "@/components/pages/home-page";
import { createFileRoute } from "@tanstack/react-router";
import { getSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => getSeoMeta({
    title: "Evaly - Create, Run, and Grade Tests in Real-Time",
    description: "Stop waiting for results. Create tests with AI, monitor participants live, and see every answer the moment it happens. Free for educators, HR teams, and trainers.",
  }),
});
