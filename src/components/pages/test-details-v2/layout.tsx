import { Outlet, useParams, useNavigate, useLocation, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileQuestion,
  Settings as SettingsIcon,
  Paintbrush,
  Shield,
  SlidersHorizontal,
  Activity,
  FileText,
  BarChart3,
  LockIcon,
  MoreVertical,
  Copy,
  Download,
  Archive,
  Trash2,
  PanelLeftClose,
  PanelLeft,
  Share2,
  HelpCircle,
  Home
} from "lucide-react";
import { useState } from "react";
import { useTestV2 } from "@/hooks/use-test-v2";
import { formatDistanceToNow } from "date-fns";

export default function TestDetailsLayout() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Get test data from hook
  const { status, settings, lastSaved, publishTest, unpublishTest } = useTestV2(testId);

  const isResultsDisabled = status === "draft" || status === "scheduled";
  const isAccessDisabled = status === "draft" || status === "scheduled";
  const isPublished = status === "active" || status === "finished";

  // Helper to check if route is active
  const isActive = (path: string) => location.pathname.includes(path);

  // Get status badge variant
  const getStatusBadge = () => {
    switch (status) {
      case "active":
        return <Badge variant="default">Active</Badge>;
      case "scheduled":
        return <Badge variant="secondary">Scheduled</Badge>;
      case "finished":
        return <Badge variant="outline">Finished</Badge>;
      default:
        return <Badge variant="secondary">Draft</Badge>;
    }
  };

  // Get current page name
  const getCurrentPageName = () => {
    if (isActive("/questions")) return "Questions";
    if (isActive("/settings")) return "Settings";
    if (isActive("/design")) return "Design";
    if (isActive("/access")) return "Access";
    if (isActive("/advanced")) return "Advanced rules";
    if (isActive("/share")) return "Share";
    if (isActive("/monitor")) return "Monitor live";
    if (isActive("/review")) return "Review answers";
    if (isActive("/analytics")) return "Analytics";
    return "Test Details";
  };

  return (
    <div className="w-full space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/app/tests" className="hover:text-foreground flex items-center gap-1">
          <Home className="size-3.5" />
          Tests
        </Link>
        <span>/</span>
        <span className="text-foreground">{settings.name}</span>
        <span>/</span>
        <span className="text-foreground">{getCurrentPageName()}</span>
      </div>

      {/* Header */}
      <div className="flex flex-row justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium tracking-tight">{settings.name}</h1>
            {getStatusBadge()}
          </div>
          <p className="text-muted-foreground mt-1">{settings.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Save Indicator */}
          <span className="text-sm text-muted-foreground">
            Saved {formatDistanceToNow(lastSaved, { addSuffix: true })}
          </span>

          {/* Quick Actions Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Copy className="size-4 mr-2" />
                Duplicate Test
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Download className="size-4 mr-2" />
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Archive className="size-4 mr-2" />
                Archive
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="size-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline">Preview</Button>
          {isPublished ? (
            <Button variant="outline" onClick={unpublishTest}>
              Unpublish Test
            </Button>
          ) : (
            <Button onClick={publishTest}>Publish Test</Button>
          )}
        </div>
      </div>

      <div className="flex flex-row gap-6">
        {/* Sidebar */}
        <div className="relative">
          <aside
            className={`flex flex-col gap-4 flex-shrink-0 sticky top-6 self-start transition-all duration-200 ${
              sidebarCollapsed ? "w-16" : "w-56"
            }`}
          >
          {/* Collapse Toggle - Only show when collapsed */}
          {sidebarCollapsed && (
            <Button
              variant="ghost"
              rounded={false}
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="justify-center h-8"
              aria-label="Expand sidebar"
            >
              <PanelLeft className="size-4" />
            </Button>
          )}

          {/* Build Section */}
          <div className="flex flex-col gap-1">
            {!sidebarCollapsed && (
              <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground flex items-center justify-between relative">
                <span>Build</span>
                <Button
                  variant="outline"
                  size="icon-xxs"
                  rounded={false}
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="absolute -right-3"
                  aria-label="Collapse sidebar"
                >
                  <PanelLeftClose className="size-3.5" />
                </Button>
              </div>
            )}

            <Button
              variant={isActive("/questions") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              onClick={() => navigate({
                to: "/app/tests/$testId/questions",
                params: { testId }
              })}
            >
              <FileQuestion className="size-4" />
              {!sidebarCollapsed && "Questions"}
            </Button>

            <Button
              variant={isActive("/settings") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              onClick={() => navigate({
                to: "/app/tests/$testId/settings",
                params: { testId }
              })}
            >
              <SettingsIcon className="size-4" />
              {!sidebarCollapsed && "Settings"}
            </Button>

            <Button
              variant={isActive("/design") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              onClick={() => navigate({
                to: "/app/tests/$testId/design",
                params: { testId }
              })}
            >
              <Paintbrush className="size-4" />
              {!sidebarCollapsed && "Design"}
            </Button>
          </div>

          {/* Control Section */}
          <div className="flex flex-col gap-1">
            {!sidebarCollapsed && (
              <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
                Control
              </div>
            )}

            <Button
              variant={isActive("/access") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              disabled={isAccessDisabled}
              onClick={() => !isAccessDisabled && navigate({
                to: "/app/tests/$testId/access",
                params: { testId }
              })}
            >
              {isAccessDisabled && <LockIcon className="size-4" />}
              {!isAccessDisabled && <Shield className="size-4" />}
              {!sidebarCollapsed && "Access"}
            </Button>

            {isPublished && (
              <Button
                variant={isActive("/share") ? "secondary" : "ghost"}
                className={sidebarCollapsed ? "justify-center" : "justify-start"}
                rounded={false}
                onClick={() => navigate({
                  to: "/app/tests/$testId/share",
                  params: { testId }
                })}
              >
                <Share2 className="size-4" />
                {!sidebarCollapsed && "Share"}
              </Button>
            )}

            <Button
              variant={isActive("/advanced") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              onClick={() => navigate({
                to: "/app/tests/$testId/advanced",
                params: { testId }
              })}
            >
              <SlidersHorizontal className="size-4" />
              {!sidebarCollapsed && "Advanced rules"}
            </Button>
          </div>

          {/* Results Section */}
          <div className="flex flex-col gap-1">
            {!sidebarCollapsed && (
              <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
                Results
              </div>
            )}

            <Button
              variant={isActive("/monitor") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              disabled={isResultsDisabled}
              onClick={() => !isResultsDisabled && navigate({
                to: "/app/tests/$testId/monitor",
                params: { testId }
              })}
            >
              {isResultsDisabled && <LockIcon className="size-4" />}
              {!isResultsDisabled && <Activity className="size-4" />}
              {!sidebarCollapsed && "Monitor live"}
            </Button>

            <Button
              variant={isActive("/review") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              disabled={isResultsDisabled}
              onClick={() => !isResultsDisabled && navigate({
                to: "/app/tests/$testId/review",
                params: { testId }
              })}
            >
              {isResultsDisabled && <LockIcon className="size-4" />}
              {!isResultsDisabled && <FileText className="size-4" />}
              {!sidebarCollapsed && "Review answers"}
            </Button>

            <Button
              variant={isActive("/analytics") ? "secondary" : "ghost"}
              className={sidebarCollapsed ? "justify-center" : "justify-start"}
              rounded={false}
              disabled={isResultsDisabled}
              onClick={() => !isResultsDisabled && navigate({
                to: "/app/tests/$testId/analytics",
                params: { testId }
              })}
            >
              {isResultsDisabled && <LockIcon className="size-4" />}
              {!isResultsDisabled && <BarChart3 className="size-4" />}
              {!sidebarCollapsed && "Analytics"}
            </Button>
          </div>

          {/* Help Section */}
          {!sidebarCollapsed && (
            <div className="mt-4 border-t pt-4">
              <Button variant="ghost" className="justify-start w-full" size="sm">
                <HelpCircle className="size-4 mr-2" />
                Need help?
              </Button>
            </div>
          )}
        </aside>
        </div>

        {/* Main Content */}
        <main className="flex-1 pb-20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
