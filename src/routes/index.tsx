import HomePage from "@/components/pages/home-page";
import { createFileRoute } from "@tanstack/react-router";
import { getSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => getSeoMeta({
    title: "Evaly - Modern Online Assessment Platform",
    description: "Create, distribute, and analyze tests with ease. Built for educators, trainers, and HR teams who want powerful features without the complexity.",
  }),
});
