import { createFileRoute } from "@tanstack/react-router";
import NotificationsPage from "@/components/pages/notifications";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/notifications")({
  component: () => (
    <LayoutTransition>
      <NotificationsPage />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [{ title: "Notifications | Evaly" }],
  }),
});
