import { createFileRoute } from "@tanstack/react-router";
import AccountSettingsPage from "@/components/pages/account-settings";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/account")({
  component: ()=> (
    <LayoutTransition>
      <AccountSettingsPage role="organizer" />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Account Settings | Evaly",
      },
      {
        name: "description",
        content: "Manage your account preferences and profile",
      },
    ],
  }),
});
