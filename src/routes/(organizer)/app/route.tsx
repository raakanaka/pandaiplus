import LoginOrganizerPage from "@/components/pages/login-organizer";
import OrganizerOnboarding from "@/components/pages/organizer-onboarding";
import DashboardNavbar from "@/components/shared/dashboard-navbar/dashboard-navbar";
import LoadingScreen from "@/components/shared/loading-screen";
import { DashboardNotFound } from "@/components/pages/dashboard-not-found";
import { api } from "@convex/_generated/api";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  Unauthenticated,
  AuthLoading,
  Authenticated,
  useQuery,
} from "convex/react";

export const Route = createFileRoute("/(organizer)/app")({
  component: App,
  notFoundComponent: DashboardNotFound,
  head: () => ({
    meta: [
      {
        title: "Evaly Dashboard",
      },
      {
        name: "description",
        content: "Evaly - Create and manage your tests",
      },
    ],
  }),
});

function App() {
  const user = useQuery(api.organizer.profile.getProfile);
  return (
    <>
      <AuthLoading>
        <LoadingScreen />
      </AuthLoading>
      <Unauthenticated>
        <LoginOrganizerPage />
      </Unauthenticated>
      <Authenticated>
        {user && !user?.selectedOrganizationId ? (
          <OrganizerOnboarding defaultFullname={user?.name} />
        ) : (
          <div className="flex flex-col min-h-screen">
            <DashboardNavbar />
            <main className="container flex-1 py-10">
              <Outlet />
            </main>
          </div>
        )}
      </Authenticated>
    </>
  );
}
