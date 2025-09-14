import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { BookLock, Home, Settings, SquareUserRound, FileText } from "lucide-react";
import { NavUser } from "./nav-user";
import { NavOrganization } from "./nav-organization";
import { LogoLink } from "../logo";

const navItems = [
  {
    name: "Dashboard",
    href: "/app",
    icon: Home,
  },
  {
    name: "Tests",
    href: "/app/tests",
    icon: FileText,
  },
  {
    name: "Questions",
    href: "/app/questions",
    icon: BookLock,
  },
  {
    name: "Participants",
    href: "/app/participants",
    icon: SquareUserRound,
  },
  {
    name: "Settings",
    href: "/app/settings",
    icon: Settings,
  },
];

const DashboardSidebar = ({ className }: { className?: string }) => {
  const pathname = useLocation({
    select(state) {
      return state.pathname;
    },
  });

  // Determine active item based on current pathname
  const getActiveItem = () => {
    // Exact match first
    if (pathname === "/app") return "/app";
    
    // Find the best matching nav item (longest matching path wins)
    const matchingItem = navItems
      .filter(item => pathname.startsWith(item.href))
      .sort((a, b) => b.href.length - a.href.length)[0];
    
    return matchingItem?.href || "/app";
  };

  const activeItem = getActiveItem();

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex flex-col gap-4">
        <LogoLink href="/app"/>
        <NavOrganization />
      </div>
      <div className="flex flex-col mt-6 flex-1">
        {navItems.map((e) => (
          <Link to={e.href} key={e.href}>
            <button
              className={cn(
                "font-medium py-2 flex flex-row items-center text-[15px] gap-2 w-full",
                activeItem === e.href
                  ? "font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <e.icon className="size-4" />
              {e.name}
            </button>
          </Link>
        ))}
      </div>
      <div>
        <NavUser />
      </div>
    </div>
  );
};

export default DashboardSidebar;
