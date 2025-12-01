import { SidebarTrigger } from "@/components/ui/sidebar";
import { Link } from "@tanstack/react-router";

export function DashboardMobileHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 md:hidden">
      <SidebarTrigger />
      <Link to="/app" className="font-semibold text-sm">
        Evaly
      </Link>
      <div className="w-9" /> {/* Spacer for centering */}
    </header>
  );
}
