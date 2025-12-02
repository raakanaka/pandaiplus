import { SidebarTrigger } from "@/components/ui/sidebar";

export function DashboardMobileHeader() {
  return (
    <div className="absolute top-4 left-4 z-40 md:hidden">
      <SidebarTrigger />
    </div>
  );
}
