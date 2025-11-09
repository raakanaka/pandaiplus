import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  FileQuestion,
  Clock,
  Shield,
  Users,
  AlertCircle,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { useState } from "react";
import { format } from "date-fns";
import { ChevronDown, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/(organizer)/app/tests/(publish)/$testId/publish")({
  component: PublishTestPage,
  head: () => ({
    meta: [
      {
        title: "Publish Test | Evaly",
      },
      {
        name: "description",
        content: "Review and publish your test",
      },
    ],
  }),
});

function PublishTestPage() {
  const { testId } = Route.useParams();
  const navigate = useNavigate();
  const [isPublishing, setIsPublishing] = useState(false);
  const [showSectionBreakdown, setShowSectionBreakdown] = useState(false);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const accessSettings = useQuery(api.organizer.testAccess.getAccessSettings, {
    testId: testId as Id<"test">,
  });

  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const participants = useQuery(api.organizer.testAccess.getTestParticipants, {
    testId: testId as Id<"test">,
  });

  const participantGroups = useQuery(api.organizer.testAccess.getTestParticipantGroups, {
    testId: testId as Id<"test">,
  });

  // Mutations
  const publishTest = useMutation(api.organizer.test.publishTest);

  // Calculate values
  const questionCount =
    sections?.reduce((sum, section) => sum + (section.numOfQuestions || 0), 0) || 0;
  const sectionCount = sections?.length || 0;
  const participantCount =
    (participants?.length || 0) +
    (participantGroups?.reduce((sum, pg) => sum + pg.members, 0) || 0);
  const totalSectionDuration = sections?.reduce((sum, s) => sum + (s.duration || 0), 0) || 0;

  const hasSchedule = !!(accessSettings?.scheduledStartAt && accessSettings?.scheduledEndAt);
  const scheduledStart = accessSettings?.scheduledStartAt
    ? new Date(accessSettings.scheduledStartAt)
    : undefined;
  const scheduledEnd = accessSettings?.scheduledEndAt
    ? new Date(accessSettings.scheduledEndAt)
    : undefined;

  const accessType = test?.access || "public";
  const hasPassword = !!accessSettings?.password;
  const isAlreadyPublished = !!test?.heldAt;

  // Validation
  const errors = [];
  const warnings = [];

  if (questionCount === 0) {
    errors.push("Add at least one question before publishing");
  }

  // Validation for section-based duration mode
  if (test?.useSectionDurations && sections && sections.length > 0) {
    // Check that all sections have durations set
    const sectionsWithoutDuration = sections.filter((s) => !s.duration || s.duration <= 0);
    if (sectionsWithoutDuration.length > 0) {
      errors.push(
        `All sections must have a duration set. ${sectionsWithoutDuration.length} section${sectionsWithoutDuration.length > 1 ? 's' : ''} ${sectionsWithoutDuration.length > 1 ? 'are' : 'is'} missing duration. Please set durations in Questions page.`
      );
    }
  }

  // Check schedule conflict only when using section-based durations
  if (test?.useSectionDurations && hasSchedule && scheduledStart && scheduledEnd && totalSectionDuration > 0) {
    const testWindowMinutes = Math.floor(
      (scheduledEnd.getTime() - scheduledStart.getTime()) / (1000 * 60)
    );
    if (totalSectionDuration > testWindowMinutes) {
      errors.push(
        `Section durations (${totalSectionDuration} min) exceed availability window (${testWindowMinutes} min). Please adjust section durations or extend the availability window in Access settings.`
      );
    }
  }

  // Validation for schedule-based duration mode
  if (!test?.useSectionDurations && !hasSchedule) {
    errors.push(
      "Please set a schedule in Access settings. The schedule determines how long participants have to complete the test."
    );
  }

  if (accessType === "private" && participantCount === 0) {
    warnings.push("No participants assigned yet. You can add them later in Access settings.");
  }

  if (isAlreadyPublished) {
    warnings.push("This test is already published. Publishing again will restart it.");
  }

  const hasErrors = errors.length > 0;

  const handlePublish = async () => {
    setIsPublishing(true);

    try {
      if (hasSchedule && scheduledStart && scheduledEnd) {
        // Publish with schedule
        await publishTest({
          testId: testId as Id<"test">,
          startOption: "schedule",
          scheduledStartAt: scheduledStart.getTime(),
          scheduledEndAt: scheduledEnd.getTime(),
        });
        toast.success("Test scheduled successfully!");
      } else {
        // Publish now without schedule
        await publishTest({
          testId: testId as Id<"test">,
          startOption: "now",
        });
        toast.success("Test published successfully!");
      }

      navigate({ to: "/app/tests/$testId/questions", params: { testId } });
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to publish test");
      toast.error(errorMessage);
      console.error("Error publishing test:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: "/app/tests/$testId/questions", params: { testId } })}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div>
          <h1 className="text-2xl font-bold">{test?.title || "Untitled Test"}</h1>
          <p className="text-muted-foreground mt-1">Review your test before publishing</p>
        </div>
      </div>

      {/* Errors */}
      {errors.map((error, index) => (
        <Alert key={index} variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Cannot Publish</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ))}

      {/* Warnings */}
      {warnings.map((warning, index) => (
        <Alert key={index}>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Warning</AlertTitle>
          <AlertDescription>{warning}</AlertDescription>
        </Alert>
      ))}

      {/* Test Summary */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Test Summary</h2>

          <div className="space-y-4">
            {/* Content */}
            <div className="flex items-start gap-3">
              <FileQuestion className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Content</p>
                <p className="text-sm text-muted-foreground">
                  {questionCount} {questionCount === 1 ? "question" : "questions"} in {sectionCount}{" "}
                  {sectionCount === 1 ? "section" : "sections"}
                </p>
              </div>
              <Link
                to="/app/tests/$testId/questions"
                params={{ testId }}
                className="text-sm text-primary hover:underline shrink-0"
              >
                Edit
              </Link>
            </div>

            <Separator />

            {/* Schedule & Duration - Display varies based on useSectionDurations */}
            {test?.useSectionDurations ? (
              // Mode 1: Section-based durations - show duration and schedule separately
              <>
                {totalSectionDuration > 0 && (
                  <>
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">Test Duration</p>
                          {sections && sections.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setShowSectionBreakdown(!showSectionBreakdown)}
                              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                            >
                              {showSectionBreakdown ? (
                                <>
                                  <ChevronDown className="h-3 w-3" />
                                  Hide breakdown
                                </>
                              ) : (
                                <>
                                  <ChevronRight className="h-3 w-3" />
                                  Show breakdown
                                </>
                              )}
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">{totalSectionDuration} minutes total</p>

                        {/* Section breakdown */}
                        {showSectionBreakdown && sections && sections.length > 1 && (
                          <div className="mt-3 space-y-2 pl-3 border-l-2 border-muted">
                            {sections.map((section, index) => (
                              <div key={section._id} className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">
                                  Section {index + 1}: {section.title || "Untitled"}
                                </span>
                                <span className="text-muted-foreground font-medium">
                                  {section.duration || 0} min
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <Link
                        to="/app/tests/$testId/questions"
                        params={{ testId }}
                        className="text-sm text-primary hover:underline shrink-0"
                      >
                        Edit
                      </Link>
                    </div>
                    <Separator />
                  </>
                )}

                {hasSchedule && scheduledStart && scheduledEnd ? (
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0 space-y-2">
                      <p className="text-sm font-medium">Availability Window</p>
                      <p className="text-sm text-muted-foreground">
                        {format(scheduledStart, "MMM d, yyyy 'at' h:mm a")}
                        <br />
                        to {format(scheduledEnd, "MMM d, yyyy 'at' h:mm a")}
                      </p>
                      {totalSectionDuration > 0 && (
                        <div className="flex items-center gap-2 pt-1">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                totalSectionDuration > Math.floor((scheduledEnd.getTime() - scheduledStart.getTime()) / (1000 * 60))
                                  ? "bg-destructive"
                                  : "bg-primary"
                              }`}
                              style={{
                                width: `${Math.min(
                                  100,
                                  (totalSectionDuration / Math.floor((scheduledEnd.getTime() - scheduledStart.getTime()) / (1000 * 60))) * 100
                                )}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {Math.floor((scheduledEnd.getTime() - scheduledStart.getTime()) / (1000 * 60))} min window
                          </span>
                        </div>
                      )}
                    </div>
                    <Link
                      to="/app/tests/$testId/access"
                      params={{ testId }}
                      className="text-sm text-primary hover:underline shrink-0"
                    >
                      Edit
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Availability Window</p>
                      <p className="text-sm text-muted-foreground">No window set - available immediately</p>
                    </div>
                    <Link
                      to="/app/tests/$testId/access"
                      params={{ testId }}
                      className="text-sm text-primary hover:underline shrink-0"
                    >
                      Add
                    </Link>
                  </div>
                )}
              </>
            ) : (
              // Mode 2: Schedule-based duration - merged display
              <>
                {hasSchedule && scheduledStart && scheduledEnd ? (
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Schedule</p>
                      <p className="text-sm text-muted-foreground">
                        {format(scheduledStart, "MMM d, yyyy 'at' h:mm a")} to {format(scheduledEnd, "MMM d, yyyy 'at' h:mm a")}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Test duration: {Math.floor((scheduledEnd.getTime() - scheduledStart.getTime()) / (1000 * 60))} minutes
                      </p>
                    </div>
                    <Link
                      to="/app/tests/$testId/access"
                      params={{ testId }}
                      className="text-sm text-primary hover:underline shrink-0"
                    >
                      Edit
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Schedule</p>
                      <p className="text-sm text-muted-foreground">No schedule set - starts immediately</p>
                    </div>
                    <Link
                      to="/app/tests/$testId/access"
                      params={{ testId }}
                      className="text-sm text-primary hover:underline shrink-0"
                    >
                      Add
                    </Link>
                  </div>
                )}
              </>
            )}

            <Separator />

            {/* Access */}
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Access</p>
                <p className="text-sm text-muted-foreground capitalize">{accessType}</p>
                {hasPassword && (
                  <p className="text-sm text-muted-foreground">Password required</p>
                )}
              </div>
              <Link
                to="/app/tests/$testId/access"
                params={{ testId }}
                className="text-sm text-primary hover:underline shrink-0"
              >
                Edit
              </Link>
            </div>

            {/* Participants for private tests */}
            {accessType === "private" && (
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Participants</p>
                  <p className="text-sm text-muted-foreground">
                    {participantCount} {participantCount === 1 ? "participant" : "participants"}
                  </p>
                </div>
                <Link
                  to="/app/tests/$testId/access"
                  params={{ testId }}
                  className="text-sm text-primary hover:underline shrink-0"
                >
                  Manage
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* What Happens Next */}
        {!hasErrors && (
          <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
            <p className="text-sm font-medium">What happens when you publish?</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              {hasSchedule ? (
                <>
                  <li>Test will become available at the scheduled start time</li>
                  <li>Participants can access it using the test link</li>
                  <li>Test will automatically end at the scheduled end time</li>
                </>
              ) : (
                <>
                  <li>Test becomes immediately available to participants</li>
                  <li>Participants can access it using the test link</li>
                  <li>You'll need to manually stop the test when done</li>
                </>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/app/tests/$testId/questions", params: { testId } })}
          disabled={isPublishing}
        >
          Cancel
        </Button>

        <Button onClick={handlePublish} disabled={hasErrors || isPublishing}>
          {isPublishing ? "Publishing..." : "Publish Test"}
        </Button>
      </div>
    </div>
  );
}
