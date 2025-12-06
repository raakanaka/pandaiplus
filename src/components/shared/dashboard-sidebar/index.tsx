import { BooksIcon } from "@phosphor-icons/react/dist/csr/Books";
import { FireIcon } from "@phosphor-icons/react/dist/csr/Fire";
import { FolderUserIcon } from "@phosphor-icons/react/dist/csr/FolderUser";
import { GearSixIcon } from "@phosphor-icons/react/dist/csr/GearSix";
import { HouseIcon } from "@phosphor-icons/react/dist/csr/House";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "../../ui/sidebar";
import { NavOrganization } from "./nav-organization";
import { SidebarUser } from "./sidebar-user";
import { useMemo } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { HeadsetIcon } from "@phosphor-icons/react/dist/csr/Headset";
import { NotificationBell } from "../notifications";

const DashboardSidebar = () => {
  const navItems = [
    {
      name: "Dashboard",
      href: "/app",
      icon: HouseIcon,
    },
    {
      name: "Tests",
      href: "/app/tests",
      icon: FireIcon,
    },
    {
      name: "Questions",
      href: "/app/questions",
      icon: BooksIcon,
    },
    {
      name: "User Groups",
      href: "/app/user-groups",
      icon: FolderUserIcon,
    },
    {
      name: "Settings",
      href: "/app/settings",
      icon: GearSixIcon,
    },
  ];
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
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="mb-4 flex flex-row items-center justify-between">
        <NavOrganization />
        <NotificationBell />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link to={item.href}>
                <SidebarMenuButton
                  className="gap-4"
                  variant={activeItem === item.href ? "secondary" : "muted"}
                >
                  {item.icon && <item.icon size={20} weight={activeItem === item.href ? "duotone" : "regular"}/>}
                  <span>{item.name}</span>
                </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton variant={"muted"} asChild>
              <Link to="/docs">
                <BookOpenIcon className="size-4" />
                <span>Documentation</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton variant={"muted"} asChild>
              <Link to="/contact">
                <HeadsetIcon className="size-4" />
                <span>Support</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};

export default DashboardSidebar;
