import LoginOrganizerPage from "@/components/pages/login-organizer";
import OrganizerOnboarding from "@/components/pages/organizer-onboarding";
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
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import DashboardSidebar from "@/components/shared/dashboard-sidebar";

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
          <SidebarProvider>
            {/* <DashboardNavbar /> */}
            <DashboardSidebar />
            <SidebarInset className="py-6 md:px-8">
              <main className="container">
                <Outlet />
              </main>
            </SidebarInset>
          </SidebarProvider>
        )}
      </Authenticated>
    </>
  );
}
