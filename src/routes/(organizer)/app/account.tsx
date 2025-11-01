import { createFileRoute } from "@tanstack/react-router";
import AccountSettingsPage from "@/components/pages/account-settings";

export const Route = createFileRoute("/(organizer)/app/account")({
  component: AccountSettingsPage,
});
