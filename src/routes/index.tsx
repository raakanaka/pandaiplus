import HomePage from "@/components/pages/home-page";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      {
        title: "Evaly - Modern Online Assessment Platform",
      },
      {
        name: "description",
        content: "Create, distribute, and analyze tests with ease. Built for educators, trainers, and HR teams who want powerful features without the complexity.",
      },
    ],
  }),
});
