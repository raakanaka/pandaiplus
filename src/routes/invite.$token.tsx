import { createFileRoute } from "@tanstack/react-router";
import InviteAcceptance from "@/components/pages/invite-acceptance";

export const Route = createFileRoute("/invite/$token")({
  component: InviteAcceptance,
  head: () => ({
    meta: [
      {
        title: "Accept Invitation - Evaly",
      },
      {
        name: "description",
        content: "Accept your invitation to join an organization on Evaly",
      },
    ],
  }),
});
