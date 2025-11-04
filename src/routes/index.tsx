import LandingPage from "@/components/pages/landing-page";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      {
        title: "Evaly - Coming Soon",
      },
      {
        name: "description",
        content: "Something amazing is brewing. Join our waitlist to be the first to know when we launch.",
      },
    ],
  }),
});
