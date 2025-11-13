import LayoutTransition from "@/components/layout/layout-transition";
import AccountSettingsPage from "@/components/pages/account-settings";
import SectionNavbar from "@/components/pages/~participants/landing-test/section-navbar";
import { Button } from "@/components/ui/button";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";

export const Route = createFileRoute("/(participant)/account-settings")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <LayoutTransition>
      <SectionNavbar />
      <div className="max-w-screen-md mx-auto mb-4">
        <Button variant="outline" size="sm" onClick={() => history.back()}>
          <ArrowLeftIcon className="size-4" />
          Back to test
        </Button>
      </div>
      <AccountSettingsPage
        role="participant"
        className="mb-10 max-w-screen-md"
      />
    </LayoutTransition>
  );
}
