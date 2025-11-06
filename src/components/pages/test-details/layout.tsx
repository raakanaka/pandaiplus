import { Outlet, useParams, useNavigate, useLocation } from "@tanstack/react-router";
import { Button, buttonVariants } from "@/components/ui/button";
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
  StopCircle
} from "lucide-react";
import { useMemo, useState } from "react";
import { cn, getErrorMessage } from "@/lib/utils";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StartTestDialog } from "./start-test-dialog";
import { TestStatusBadge } from "./test-status-badge";
import { useMutation } from "convex/react";
import { toast } from "sonner";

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
  const [isStopping, setIsStopping] = useState(false);
  const [stopReason, setStopReason] = useState("");

  // Mutations
  const stopTest = useMutation(api.organizer.test.stopTest);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  // Check test status
  const now = Date.now();
  const isPublished = test?.isPublished ?? false;
  const finishedAt = test?.finishedAt;
  const scheduledStartAt = test?.scheduledStartAt;
  const scheduledEndAt = test?.scheduledEndAt;

  // Determine current state
  // Check finishedAt first - if test is finished, it's finished regardless of isPublished
  const isFinished = !!finishedAt;
  const isScheduledFuture = !isFinished && isPublished && scheduledStartAt && scheduledStartAt > now;
  const isTestActive = !isFinished && isPublished && scheduledStartAt && scheduledStartAt <= now;
  const isDraft = !isFinished && !isPublished;

  const canShare = isPublished && !isFinished;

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

  const handleStopTest = async () => {
    if (!test?._id) return;

    setIsStopping(true);
    try {
      await stopTest({
        testId: test._id,
        reason: stopReason.trim() || undefined
      });
      toast.success(isTestActive ? "Test stopped successfully" : "Schedule cancelled");
      setStopReason(""); // Clear the reason after successful stop
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to stop test");
      toast.error(errorMessage);
      console.error("Error stopping test:", error);
    } finally {
      setIsStopping(false);
    }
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
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-medium tracking-tight">
            {test.title || "Untitled Test"}
          </h1>
          {/* Status Badge */}
          <TestStatusBadge
            status={
              isDraft ? "draft" :
              isScheduledFuture ? "scheduled" :
              isTestActive ? "active" :
              isFinished ? "finished" : "draft"
            }
            scheduledStartAt={scheduledStartAt}
            scheduledEndAt={scheduledEndAt}
            finishedAt={finishedAt}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {/* Draft State - Show Start Test Button */}
          {isDraft && <StartTestDialog />}

          {/* Scheduled State - Show Cancel Schedule Only */}
          {isScheduledFuture && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isStopping}
                >
                  <StopCircle className="size-4" />
                  Cancel Schedule
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Scheduled Test?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will cancel the scheduled test. The test will return to draft mode and will not start at the scheduled time.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4">
                  <Label htmlFor="cancel-reason" className="text-sm font-medium">
                    Reason (Optional)
                  </Label>
                  <Textarea
                    id="cancel-reason"
                    placeholder="Why are you cancelling this test?"
                    value={stopReason}
                    onChange={(e) => setStopReason(e.target.value)}
                    className="mt-2"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This helps track why tests are cancelled
                  </p>
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setStopReason("")}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleStopTest}
                    className={cn(buttonVariants({ variant: "destructive" }))}
                  >
                    {isStopping ? "Cancelling..." : "Yes, Cancel Schedule"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {/* Active State - Show Stop Test Button */}
          {isTestActive && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isStopping}
                >
                  <StopCircle className="size-4" />
                  Stop Test
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Stop Active Test?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will immediately stop the test and prevent any new participants from joining. Participants currently taking the test will be able to finish their attempt.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4">
                  <Label htmlFor="stop-reason" className="text-sm font-medium">
                    Reason (Optional)
                  </Label>
                  <Textarea
                    id="stop-reason"
                    placeholder="Why are you stopping this test?"
                    value={stopReason}
                    onChange={(e) => setStopReason(e.target.value)}
                    className="mt-2"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This helps track why tests are stopped
                  </p>
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setStopReason("")}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleStopTest}
                    className={cn(buttonVariants({ variant: "destructive" }))}
                  >
                    {isStopping ? "Stopping..." : "Yes, Stop Test"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {/* Share Button - Show for scheduled and active tests */}
          {canShare && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">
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
