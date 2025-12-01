import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { QuestionIcon } from "@phosphor-icons/react/dist/csr/Question";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ShieldIcon } from "@phosphor-icons/react/dist/csr/Shield";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { useState } from "react";
import { format } from "date-fns";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { DialogStartNow } from "@/components/shared/dialog-start-now";
import { DialogScheduleLater } from "@/components/shared/dialog-schedule-later";
import { DurationSection } from "@/components/pages/test-details/settings/section-duration";
import { EditTitleDialog } from "@/components/pages/test-details/edit-title-dialog";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute(
  "/(organizer)/app/tests/(publish)/$testId/publish"
)({
  component: () => (
    <LayoutTransition>
      <PublishTestPage />
    </LayoutTransition>
  ),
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

  const participantGroups = useQuery(
    api.organizer.testAccess.getTestParticipantGroups,
    {
      testId: testId as Id<"test">,
    }
  );

  // Mutations
  const publishTest = useMutation(api.organizer.test.publishTest);

  // Calculate values
  const questionCount =
    sections?.reduce(
      (sum, section) => sum + (section.numOfQuestions || 0),
      0
    ) || 0;
  const sectionCount = sections?.length || 0;
  const participantCount =
    (participants?.length || 0) +
    (participantGroups?.reduce((sum, pg) => sum + pg.members, 0) || 0);
  const totalSectionDuration =
    sections?.reduce((sum, s) => sum + (s.duration || 0), 0) || 0;

  const hasSchedule = !!(
    accessSettings?.scheduledStartAt && accessSettings?.scheduledEndAt
  );
  const scheduledStart = accessSettings?.scheduledStartAt
    ? new Date(accessSettings.scheduledStartAt)
    : undefined;
  const scheduledEnd = accessSettings?.scheduledEndAt
    ? new Date(accessSettings.scheduledEndAt)
    : undefined;

  const accessType = test?.access || "public";
  const hasPassword = !!accessSettings?.password;
  const isAlreadyPublished = !!test?.heldAt;

  // Schedule validation helper
  const isScheduleValid = () => {
    if (!hasSchedule || !scheduledStart || !scheduledEnd) {
      return false;
    }

    const now = Date.now();

    // Check if start time is in the past
    if (scheduledStart.getTime() < now) {
      return false;
    }

    // Check if end time is in the past
    if (scheduledEnd.getTime() < now) {
      return false;
    }

    // Check if end time is after start time
    if (scheduledEnd.getTime() <= scheduledStart.getTime()) {
      return false;
    }

    return true;
  };

  const scheduleIsValid = isScheduleValid();

  // Validation
  const errors = [];
  const warnings = [];

  if (!test?.title || test.title.trim() === "") {
    errors.push("Test must have a title before publishing");
  }

  if (questionCount === 0) {
    errors.push("Add at least one question before publishing");
  }

  // Validation for section-based duration mode
  if (test?.useSectionDurations && sections && sections.length > 0) {
    // Check that all sections have durations set
    const sectionsWithoutDuration = sections.filter(
      (s) => !s.duration || s.duration <= 0
    );
    if (sectionsWithoutDuration.length > 0) {
      errors.push(
        `All sections must have a duration set. ${sectionsWithoutDuration.length} section${sectionsWithoutDuration.length > 1 ? "s" : ""} ${sectionsWithoutDuration.length > 1 ? "are" : "is"} missing duration. Please set durations in Questions page.`
      );
    }
  }

  // Check schedule conflict only when using section-based durations
  if (
    test?.useSectionDurations &&
    hasSchedule &&
    scheduledStart &&
    scheduledEnd &&
    totalSectionDuration > 0
  ) {
    const testWindowMinutes = Math.floor(
      (scheduledEnd.getTime() - scheduledStart.getTime()) / (1000 * 60)
    );
    if (totalSectionDuration > testWindowMinutes) {
      errors.push(
        `Section durations (${totalSectionDuration} min) exceed test schedule (${testWindowMinutes} min). Please adjust section durations or extend the test schedule in Access settings.`
      );
    }
  }

  // Schedule is now optional - tests can run with unlimited duration

  if (accessType === "private" && participantCount === 0) {
    warnings.push(
      "No participants assigned yet. You can add them later in Access settings."
    );
  }

  if (isAlreadyPublished) {
    warnings.push(
      "This test is already published. Publishing again will restart it."
    );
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
    <div className="w-full max-w-2xl mx-auto space-y-8 pb-24">
      {/* Header */}
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            navigate({ to: "/app/tests/$testId/questions", params: { testId } })
          }
          className="-ml-2"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div>
          <div className="flex items-center gap-1">
            <h1 className="text-2xl font-bold">
              {test?.title || "Untitled Test"}
            </h1>
            {test && <EditTitleDialog testId={test._id} />}
          </div>
          <p className="text-muted-foreground mt-1">
            Review your test before publishing
          </p>
        </div>
      </div>

      {/* Errors */}
      {errors.map((error, index) => (
        <Alert key={index} variant="destructive">
          <WarningCircleIcon className="h-4 w-4" />
          <AlertTitle>Cannot Publish</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ))}

      {/* Warnings */}
      {warnings.map((warning, index) => (
        <Alert key={index}>
          <WarningIcon className="h-4 w-4" />
          <AlertTitle>WarningIcon</AlertTitle>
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
              <QuestionIcon className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Content</p>
                <p className="text-sm text-muted-foreground">
                  {questionCount}{" "}
                  {questionCount === 1 ? "question" : "questions"} in{" "}
                  {sectionCount} {sectionCount === 1 ? "section" : "sections"}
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
            {test?.useSectionDurations && totalSectionDuration > 0 && (
              <>
                <div className="flex items-start gap-3">
                  <ClockIcon className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Test Duration</p>
                      {sections && sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowSectionBreakdown(!showSectionBreakdown)
                          }
                          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                        >
                          {showSectionBreakdown ? (
                            <>
                              <CaretDownIcon className="h-3 w-3" />
                              Hide breakdown
                            </>
                          ) : (
                            <>
                              <CaretRightIcon className="h-3 w-3" />
                              Show breakdown
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                      {totalSectionDuration} minutes total
                    </p>

                    {/* Section breakdown */}
                    {showSectionBreakdown &&
                      sections &&
                      sections.length > 1 && (
                        <div className="mt-3 pl-3 border-l-2 border-muted space-y-2">
                          <div className="rounded-md border border-muted overflow-hidden">
                            <table className="w-full text-xs">
                              <thead className="bg-muted/50">
                                <tr>
                                  <th className="text-left px-2 py-1.5 font-medium text-muted-foreground">
                                    Section
                                  </th>
                                  <th className="text-right px-2 py-1.5 font-medium text-muted-foreground">
                                    Duration
                                  </th>
                                  {hasSchedule &&
                                    scheduledStart &&
                                    scheduledEnd && (
                                      <th className="text-right px-2 py-1.5 font-medium text-muted-foreground">
                                        % of Schedule
                                      </th>
                                    )}
                                </tr>
                              </thead>
                              <tbody>
                                {sections.map((section, index) => {
                                  const sectionDuration = section.duration || 0;
                                  const windowMinutes =
                                    hasSchedule &&
                                    scheduledStart &&
                                    scheduledEnd
                                      ? Math.floor(
                                          (scheduledEnd.getTime() -
                                            scheduledStart.getTime()) /
                                            (1000 * 60)
                                        )
                                      : 0;
                                  const sectionPercentage =
                                    windowMinutes > 0
                                      ? (sectionDuration / windowMinutes) * 100
                                      : 0;

                                  return (
                                    <tr
                                      key={section._id}
                                      className="border-t border-muted/50"
                                    >
                                      <td className="px-2 py-1.5 text-muted-foreground">
                                        {index + 1}.{" "}
                                        {section.title || "Untitled"}
                                      </td>
                                      <td className="px-2 py-1.5 text-right text-muted-foreground font-medium tabular-nums">
                                        {sectionDuration} min
                                      </td>
                                      {windowMinutes > 0 && (
                                        <td className="px-2 py-1.5 text-right text-muted-foreground/70 tabular-nums">
                                          {sectionPercentage.toFixed(0)}%
                                        </td>
                                      )}
                                    </tr>
                                  );
                                })}
                              </tbody>
                              {hasSchedule &&
                                scheduledStart &&
                                scheduledEnd && (
                                  <tfoot className="bg-muted/30 border-t border-muted">
                                    <tr>
                                      <td className="px-2 py-1.5 font-medium text-muted-foreground">
                                        Total
                                      </td>
                                      <td className="px-2 py-1.5 text-right font-medium text-muted-foreground tabular-nums">
                                        {totalSectionDuration} min
                                      </td>
                                      <td className="px-2 py-1.5 text-right font-medium text-muted-foreground tabular-nums">
                                        {(
                                          (totalSectionDuration /
                                            Math.floor(
                                              (scheduledEnd.getTime() -
                                                scheduledStart.getTime()) /
                                                (1000 * 60)
                                            )) *
                                          100
                                        ).toFixed(0)}
                                        %
                                      </td>
                                    </tr>
                                  </tfoot>
                                )}
                            </table>
                          </div>
                          {hasSchedule && scheduledStart && scheduledEnd ? (
                            <p className="text-[10px] text-muted-foreground/80 italic">
                              Schedule:{" "}
                              {Math.floor(
                                (scheduledEnd.getTime() -
                                  scheduledStart.getTime()) /
                                  (1000 * 60)
                              )}{" "}
                              min total • Participants can complete sections in
                              any order
                            </p>
                          ) : (
                            <p className="text-[10px] text-muted-foreground/80 italic">
                              Set a test schedule in Access settings to see
                              timing visualization
                            </p>
                          )}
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

            {/* Schedule Section - Unified for both modes */}
            {hasSchedule && scheduledStart && scheduledEnd ? (
              <div className="flex items-start gap-3">
                <CalendarIcon className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-sm font-medium">Test Schedule</p>
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs text-muted-foreground/70">
                        Start:
                      </span>
                      <span className="text-sm text-muted-foreground font-medium">
                        {format(scheduledStart, "EEE, MMM d, yyyy")} at{" "}
                        {format(scheduledStart, "h:mm a")}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs text-muted-foreground/70">
                        End:
                      </span>
                      <span className="text-sm text-muted-foreground font-medium">
                        {format(scheduledEnd, "EEE, MMM d, yyyy")} at{" "}
                        {format(scheduledEnd, "h:mm a")}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 pt-0.5">
                      <span className="text-xs text-muted-foreground/70">
                        Duration:
                      </span>
                      <span className="text-sm font-medium text-muted-foreground">
                        {Math.floor(
                          (scheduledEnd.getTime() - scheduledStart.getTime()) /
                            (1000 * 60)
                        )}{" "}
                        minutes
                      </span>
                    </div>
                  </div>
                </div>
                <DialogScheduleLater testId={testId} showSaveOnly>
                  <button className="text-sm text-primary hover:underline shrink-0">
                    Edit
                  </button>
                </DialogScheduleLater>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <CalendarIcon className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Test Schedule</p>
                  <p className="text-sm text-muted-foreground">
                    No schedule set -{" "}
                    {test?.useSectionDurations
                      ? "available immediately"
                      : "starts immediately"}
                  </p>
                </div>
                <DialogScheduleLater testId={testId} showSaveOnly>
                  <button className="text-sm text-primary hover:underline shrink-0">
                    Add
                  </button>
                </DialogScheduleLater>
              </div>
            )}

            <Separator />

            {/* Access */}
            <div className="flex items-start gap-3">
              <ShieldIcon className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Access</p>
                <p className="text-sm text-muted-foreground capitalize">
                  {accessType}
                </p>
                {hasPassword && (
                  <p className="text-sm text-muted-foreground">
                    Password required
                  </p>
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
              <>
                <Separator />
                <div className="flex items-start gap-3">
                  <UsersIcon className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Participants</p>
                    <p className="text-sm text-muted-foreground">
                      {participantCount}{" "}
                      {participantCount === 1 ? "participant" : "participants"}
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
              </>
            )}
          </div>
        </div>

        {/* Duration Settings Section */}
        <DurationSection
          testId={testId}
          useSectionDurations={test?.useSectionDurations ?? false}
        />

        {/* What Happens Next */}
        {!hasErrors && (
          <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
            <p className="text-sm font-medium">
              What happens when you publish?
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              {hasSchedule ? (
                <>
                  <li>
                    Test will become available at the scheduled start time
                  </li>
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

      {/* Actions - Sticky at bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg md:ml-(--sidebar-width)">
        <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-3 p-4">
          <Button
            variant="secondary"
            size={"lg"}
            className="shrink-0"
            onClick={() =>
              navigate({
                to: "/app/tests/$testId/questions",
                params: { testId },
              })
            }
            disabled={isPublishing}
          >
            Cancel
          </Button>

          {/* Conditional button rendering based on schedule validity */}
          {scheduleIsValid ? (
            // Scenario 1: Valid schedule exists - show single publish button
            <Button
              size={"lg"}
              onClick={handlePublish}
              disabled={hasErrors || isPublishing}
            >
              {isPublishing ? "Publishing..." : "Publish Test"}
            </Button>
          ) : (
            // Scenario 2 & 3: No schedule or invalid schedule - show two buttons
            <div className="flex gap-2">
              <DialogStartNow testId={testId}>
                <Button size={"lg"} variant="outline" disabled={hasErrors} className="hidden sm:flex">
                  Start Now
                </Button>
                <Button size={"lg"} variant="outline" disabled={hasErrors} className="sm:hidden">
                  Now
                </Button>
              </DialogStartNow>

              <DialogScheduleLater testId={testId}>
                <Button size={"lg"} disabled={hasErrors} className="hidden sm:flex">
                  Schedule For Later
                </Button>
                <Button size={"lg"} disabled={hasErrors} className="sm:hidden">
                  Schedule
                </Button>
              </DialogScheduleLater>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
