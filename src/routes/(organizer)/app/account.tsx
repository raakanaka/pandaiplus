import { createFileRoute } from "@tanstack/react-router";
import AccountSettingsPage from "@/components/pages/account-settings";

export const Route = createFileRoute("/(organizer)/app/account")({
  component: AccountSettingsPage,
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
