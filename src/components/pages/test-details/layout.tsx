import { Outlet, useParams, useNavigate, useLocation } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Settings as SettingsIcon,
  Shield,
  Activity,
  FileText,
  BarChart3,
  type LucideIcon,
  FolderTree,
  Share2,
  Link2,
  Copy,
  Check,
  QrCode,
  Code2,
  Download,
  ExternalLink,
  XCircle,
  StopCircle
} from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardNotFound } from "../dashboard-not-found";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

  // Share dialog state
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  // Check test status
  const isTestStarted = test?.heldAt; // Test has been started/published
  const isTestScheduled = test?.scheduledStartAt; // Test has a schedule
  const canShare = isTestStarted || isTestScheduled;

  // Mock share data (will be replaced with real data)
  const testLink = "https://evaly.app/t/abc123def456";
  const embedCode = `<iframe src="https://evaly.app/embed/abc123def456" width="100%" height="600" frameborder="0"></iframe>`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(testLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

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
          path: "/access",
          label: "Access",
          icon: Shield,
          to: "/app/tests/$testId/access"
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

        {/* Action Buttons */}
        <div className="flex gap-2">
          {/* Start Test Button - Show when test hasn't started */}
          {!isTestStarted && (
            <Button variant="default">
              Start Test
            </Button>
          )}

          {/* End Test Button - Show when test is running */}
          {isTestStarted && !test.finishedAt && (
            <Button variant="destructive">
              <StopCircle className="size-4" />
              End Test
            </Button>
          )}

          {/* Share Button - Only show when test is ready to share */}
          {canShare && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Share2 className="size-4" />
                  Share
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Share Test</DialogTitle>
              <DialogDescription>
                Share your test with participants
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="link" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="link">
                  <Link2 className="size-4" />
                  Link
                </TabsTrigger>
                <TabsTrigger value="qr">
                  <QrCode className="size-4" />
                  QR Code
                </TabsTrigger>
                <TabsTrigger value="embed">
                  <Code2 className="size-4" />
                  Embed
                </TabsTrigger>
              </TabsList>

              {/* Link Tab */}
              <TabsContent value="link" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="share-link">Test URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="share-link"
                      type="text"
                      value={testLink}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button onClick={handleCopyLink} variant="outline" className="shrink-0">
                      {copiedLink ? (
                        <>
                          <Check className="size-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Anyone with this link can access the test
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <ExternalLink className="size-4" />
                    Open Link
                  </Button>
                </div>
              </TabsContent>

              {/* QR Code Tab */}
              <TabsContent value="qr" className="space-y-4">
                <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
                  <div className="size-48 bg-background border rounded-lg flex items-center justify-center">
                    {/* Placeholder QR code */}
                    <div className="grid grid-cols-8 gap-1 p-4">
                      {Array.from({ length: 64 }).map((_, i) => (
                        <div
                          key={i}
                          className={`size-2 ${
                            Math.random() > 0.5 ? "bg-foreground" : "bg-background"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    Scan to access test
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Download className="size-4" />
                    Download PNG
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Download className="size-4" />
                    Download SVG
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground">
                  Print or display this QR code for participants to scan with their mobile devices
                </p>
              </TabsContent>

              {/* Embed Tab */}
              <TabsContent value="embed" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="embed-code">HTML Embed Code</Label>
                  <div className="relative">
                    <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-xs font-mono">
                      {embedCode}
                    </pre>
                    <Button
                      onClick={handleCopyEmbed}
                      variant="outline"
                      size="sm"
                      className="absolute top-2 right-2"
                    >
                      {copiedEmbed ? (
                        <>
                          <Check className="size-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Copy and paste this code into your website's HTML
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="embed-width" className="text-xs">
                      Width
                    </Label>
                    <Input
                      id="embed-width"
                      type="text"
                      defaultValue="100%"
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="embed-height" className="text-xs">
                      Height
                    </Label>
                    <Input
                      id="embed-height"
                      type="text"
                      defaultValue="600px"
                      className="text-sm"
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
          )}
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
