import { Outlet, useParams, useNavigate, useLocation } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Settings as SettingsIcon,
  Paintbrush,
  Shield,
  SlidersHorizontal,
  Activity,
  FileText,
  BarChart3,
  Share2,
  type LucideIcon,
  FolderTree
} from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardNotFound } from "../dashboard-not-found";

type NavItem = {
  path: string;
  label: string;
  icon: LucideIcon;
  to: string;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

export default function TestDetailsLayout() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const navSections: NavSection[] = useMemo(() => [
    {
      title: "Build",
      items: [
        {
          path: "/questions",
          label: "Questions",
          icon: FolderTree,
          to: "/app/tests/$testId/questions"
        },
        {
          path: "/settings",
          label: "Settings",
          icon: SettingsIcon,
          to: "/app/tests/$testId/settings"
        },
        {
          path: "/design",
          label: "Design",
          icon: Paintbrush,
          to: "/app/tests/$testId/design"
        }
      ]
    },
    {
      title: "Control",
      items: [
        {
          path: "/access",
          label: "Access",
          icon: Shield,
          to: "/app/tests/$testId/access"
        },
        {
          path: "/share",
          label: "Share",
          icon: Share2,
          to: "/app/tests/$testId/share"
        },
        {
          path: "/advanced",
          label: "Advanced",
          icon: SlidersHorizontal,
          to: "/app/tests/$testId/advanced"
        }
      ]
    },
    {
      title: "Results",
      items: [
        {
          path: "/monitor",
          label: "Monitor",
          icon: Activity,
          to: "/app/tests/$testId/monitor"
        },
        {
          path: "/review",
          label: "Review",
          icon: FileText,
          to: "/app/tests/$testId/review"
        },
        {
          path: "/analytics",
          label: "Analytics",
          icon: BarChart3,
          to: "/app/tests/$testId/analytics"
        }
      ]
    }
  ], []);

  const isActive = (path: string) => location.pathname.includes(path);

  // Loading state
  if (test === undefined) {
    return (
      <div className="w-full">
        <div className="flex flex-row justify-between items-start mb-10">
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="flex flex-row gap-12">
          <aside className="flex flex-col gap-4 w-56">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </aside>
          <main className="flex-1">
            <Skeleton className="h-96 w-full" />
          </main>
        </div>
      </div>
    );
  }

  // Test not found or deleted
  if (test === null) {
    return <DashboardNotFound />
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-row justify-between items-start mb-10">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">
            {test.title || "Untitled Test"}
          </h1>
        </div>
      </div>

      <div className="flex flex-row gap-12">
        {/* Sidebar */}
        <aside className="flex flex-col gap-4 w-56  sticky top-16 self-start">
          {navSections.map((section) => (
            <div key={section.title} className="flex flex-col">
              <div className="py-1.5 text-xs font-medium text-muted-foreground">
                {section.title}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.path}
                    variant={"ghost"}
                    className={cn("justify-start -ml-3 h-10 text-[15px] font-normal", isActive(item.path) ? "" : "text-muted-foreground")}
                    rounded={false}
                    onClick={() => navigate({
                      to: item.to,
                      params: { testId }
                    })}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Button>
                );
              })}
            </div>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 pb-20 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
