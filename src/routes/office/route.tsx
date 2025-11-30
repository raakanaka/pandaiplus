import { createFileRoute, Outlet, Link, useLocation } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
} from "@/components/ui/sidebar";
import { HouseIcon } from "@phosphor-icons/react/dist/csr/House";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { CreditCardIcon } from "@phosphor-icons/react/dist/csr/CreditCard";
import { SignOutIcon } from "@phosphor-icons/react/dist/csr/SignOut";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { SpinnerGapIcon } from "@phosphor-icons/react/dist/csr/SpinnerGap";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

export const Route = createFileRoute("/office")({
  component: OfficeLayout,
});

const STORAGE_KEY = "office-session-token";

function PasswordGate({ onAuthenticated }: { onAuthenticated: (token: string) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const validateAccessKey = useMutation(api.office.auth.validateAccessKey);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(false);

    try {
      const result = await validateAccessKey({ key: password });
      if (result.success && result.token) {
        localStorage.setItem(STORAGE_KEY, result.token);
        onAuthenticated(result.token);
      } else {
        setError(true);
        setPassword("");
      }
    } catch {
      setError(true);
      setPassword("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted border border-border/50 mb-4">
            <LockIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h1 className="text-xl font-semibold">Evaly Office</h1>
          <p className="text-sm text-muted-foreground mt-1">Enter password to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              className={error ? "border-red-500" : ""}
            />
            {error && (
              <p className="text-xs text-red-500 mt-1">Incorrect password</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <SpinnerGapIcon className="size-4 animate-spin mr-2" />
                Verifying...
              </>
            ) : (
              "Enter"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}

function OfficeSidebar() {
  const navItems = [
    { name: "Dashboard", href: "/office", icon: HouseIcon },
    { name: "Organizations", href: "/office/organizations", icon: BuildingsIcon },
    { name: "Users", href: "/office/users", icon: UsersIcon },
    { name: "Tests", href: "/office/tests", icon: ListChecksIcon },
    { name: "Analytics", href: "/office/analytics", icon: ChartLineIcon },
    { name: "Billing", href: "/office/billing", icon: CreditCardIcon },
  ];

  const pathname = useLocation({
    select(state) {
      return state.pathname;
    },
  });

  const activeItem = useMemo(() => {
    if (pathname === "/office") return "/office";
    const matchingItem = navItems
      .filter((item) => item.href !== "/office" && pathname.startsWith(item.href))
      .sort((a, b) => b.href.length - a.href.length)[0];
    return matchingItem?.href || "/office";
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="mb-4">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary-foreground">E</span>
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="font-semibold text-sm">Evaly Office</span>
            <span className="text-xs text-muted-foreground">Admin Panel</span>
          </div>
        </div>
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
                    <item.icon size={20} weight={activeItem === item.href ? "duotone" : "regular"} />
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
            <SidebarMenuButton variant="muted" asChild>
              <Link to="/app">
                <ArrowLeftIcon className="size-4" />
                <span>Back to App</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton variant="muted" onClick={handleLogout}>
              <SignOutIcon className="size-4" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function OfficeLayout() {
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Get stored token on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setSessionToken(stored);
    setIsInitializing(false);
  }, []);

  // Verify session with backend
  const sessionVerification = useQuery(
    api.office.auth.verifySession,
    sessionToken ? { token: sessionToken } : "skip"
  );

  // Handle invalid/expired session
  useEffect(() => {
    if (sessionVerification && !sessionVerification.valid && sessionToken) {
      localStorage.removeItem(STORAGE_KEY);
      setSessionToken(null);
    }
  }, [sessionVerification, sessionToken]);

  // Show loading while initializing or verifying
  if (isInitializing || (sessionToken && sessionVerification === undefined)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Show password gate if no valid session
  if (!sessionToken || !sessionVerification?.valid) {
    return <PasswordGate onAuthenticated={(token) => setSessionToken(token)} />;
  }

  return (
    <SidebarProvider>
      <OfficeSidebar />
      <SidebarInset className="pt-6 px-4 md:px-8 pb-20">
        <main className="container">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
