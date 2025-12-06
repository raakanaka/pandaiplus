import OrganizerOnboarding from "@/components/pages/organizer-onboarding";
import LoadingScreen from "@/components/shared/loading-screen";
import { DashboardNotFound } from "@/components/pages/dashboard-not-found";
import { api } from "@convex/_generated/api";
import { createFileRoute, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import {
  Unauthenticated,
  AuthLoading,
  Authenticated,
  useQuery,
} from "convex/react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import DashboardSidebar from "@/components/shared/dashboard-sidebar";
import { DashboardMobileHeader } from "@/components/shared/dashboard-mobile-header";
import LayoutTransition from "@/components/layout/layout-transition";
import { useEffect } from "react";
import { useNotificationTitle } from "@/hooks/use-notification-title";
import { useNotificationSound } from "@/hooks/use-notification-sound";

export const Route = createFileRoute("/(organizer)/app")({
  component: App,
  notFoundComponent: ()=> (
    <LayoutTransition>
      <DashboardNotFound />
    </LayoutTransition>
  ),
  ssr: false,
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

function RedirectToLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Prevent redirect loop - only redirect if not already on an auth page
    if (location.pathname.startsWith('/login') ||
        location.pathname.startsWith('/register') ||
        location.pathname.startsWith('/forgot-password') ||
        location.pathname.startsWith('/reset-password')) {
      return;
    }

    // Build the callback URL from pathname and search string
    const searchStr = location.searchStr || '';
    const callbackUrl = location.pathname + searchStr;

    navigate({
      to: "/login",
      search: { callbackUrl },
      replace: true,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  return <LoadingScreen />;
}

function EmailVerificationGate({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const verificationStatus = useQuery(api.emailVerification.getVerificationStatus);

  useEffect(() => {
    if (verificationStatus && !verificationStatus.isVerified) {
      navigate({ to: "/verify-email", replace: true });
    }
  }, [verificationStatus, navigate]);

  // Still loading verification status
  if (verificationStatus === undefined) {
    return <LoadingScreen />;
  }

  // Not verified - show loading while redirecting
  if (verificationStatus === null || !verificationStatus.isVerified) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}

function DashboardLayout() {
  useNotificationTitle();
  useNotificationSound();

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset>
        <DashboardMobileHeader />
        <main className="container pt-14 md:pt-6 px-4 md:px-8 pb-20">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function App() {
  const user = useQuery(api.organizer.profile.getProfile);
  const userOrganizations = useQuery(api.organizer.organization.getUserOrganizations);

  return (
    <>
      <AuthLoading>
        <LoadingScreen />
      </AuthLoading>
      <Unauthenticated>
        <RedirectToLogin />
      </Unauthenticated>
      <Authenticated>
        <EmailVerificationGate>
          {user === undefined || (user && !user.selectedOrganizationId && userOrganizations === undefined) ? (
            <LoadingScreen />
          ) : user && !user.selectedOrganizationId ? (
            <OrganizerOnboarding
              defaultFullname={user.name}
              existingOrganizations={userOrganizations ?? []}
            />
          ) : (
            <DashboardLayout />
          )}
        </EmailVerificationGate>
      </Authenticated>
    </>
  );
}
