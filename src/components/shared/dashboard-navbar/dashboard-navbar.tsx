import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { BookBookmarkIcon } from "@phosphor-icons/react/dist/csr/BookBookmark";
import { HouseIcon } from "@phosphor-icons/react/dist/csr/House";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { UserCircleIcon } from "@phosphor-icons/react/dist/csr/UserCircle";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { ListIcon } from "@phosphor-icons/react/dist/csr/List";
import { NavUser } from "../dashboard-sidebar/nav-user";
import { NavOrganization } from "../dashboard-sidebar/nav-organization";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useMemo, useState } from "react";
import { ModeToggle } from "@/components/mode-toggle";

const navItems = [
  {
    name: "Dashboard",
    href: "/app",
    icon: HouseIcon,
  },
  {
    name: "Tests",
    href: "/app/tests",
    icon: FileTextIcon,
  },
  {
    name: "Questions",
    href: "/app/questions",
    icon: BookBookmarkIcon,
  },
  {
    name: "User Groups",
    href: "/app/user-groups",
    icon: UserCircleIcon,
  },
  {
    name: "Gear",
    href: "/app/settings",
    icon: GearIcon,
  },
];

const DashboardNavbar = ({ className }: { className?: string }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = useLocation({
    select(state) {
      return state.pathname;
    },
  });

  // Determine active item based on current pathname
  const activeItem = useMemo(() => {
    // Exact match first
    if (pathname === "/app") return "/app";

    // Find the best matching nav item (longest matching path wins)
    const matchingItem = navItems
      .filter((item) => pathname.startsWith(item.href))
      .sort((a, b) => b.href.length - a.href.length)[0];

    return matchingItem?.href || "/app";
  }, [pathname]);

  return (
    <nav
      className={cn(
        "sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      <div className="flex h-14 items-center justify-between gap-4 px-6">
        {/* Left side - Navigation */}
        <div className="flex items-center gap-8">
          {/* Mobile - Hamburger ListIcon */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="secondary" size="icon">
                <ListIcon  />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <div className="flex flex-col p-4 gap-1">
                {navItems.map((item) => (
                  <Link
                    to={item.href}
                    key={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <Button
                      size={"default"}
                      rounded={false}
                      variant={"ghost"}
                      className={cn("w-full justify-start", activeItem === item.href ? "" : "text-muted-foreground")}
                    >
                      {item.name}
                    </Button>
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center">
            {navItems.map((item) => (
              <Link to={item.href} key={item.href}>
                <Button
                  rounded={false}
                  variant={activeItem === item.href ? "secondary" : "ghost"}
                  className={cn("w-full justify-start text-[15px]", activeItem === item.href ? "" : "text-muted-foreground")}
                >
                  {item.name}
                </Button>
              </Link>
            ))}
          </div>
        </div>

        {/* Right side - Organization & User */}
        <div className="flex items-end gap-4">
          <NavOrganization />
          <ModeToggle />
          <NavUser />
        </div>
      </div>
    </nav>
  );
};

export default DashboardNavbar;
