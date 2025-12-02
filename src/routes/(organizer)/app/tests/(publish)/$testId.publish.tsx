import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { CalendarCheckIcon } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/csr/RocketLaunch";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { useState, useEffect } from "react";
import { format } from "date-fns";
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
  const updateAccessSettings = useMutation(api.organizer.testAccess.updateAccessSettings);

  // Redirect to monitor if test is already published
  useEffect(() => {
    if (test?.isPublished) {
      navigate({ to: "/app/tests/$testId/monitor", params: { testId } });
    }
  }, [test?.isPublished, navigate, testId]);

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
  const errors: string[] = [];
  const warnings: string[] = [];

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

  const handleRemoveSchedule = async () => {
    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        scheduledStartAt: null,
        scheduledEndAt: null,
      });
      toast.success("Schedule removed");
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to remove schedule");
      toast.error(errorMessage);
    }
  };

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

  // Loading state
  if (test === undefined) {
    return (
      <div className="w-full max-w-xl mx-auto space-y-3 pb-24">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-3 pb-28">
      {/* Header */}
      <div className="space-y-1 mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            navigate({ to: "/app/tests/$testId/questions", params: { testId } })
          }
          className="-ml-2 h-8 text-sm"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1.5" />
          Back
        </Button>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {test?.title || "Untitled Test"}
            </h1>
            {test && <EditTitleDialog testId={test._id} />}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Review before publishing
          </p>
        </div>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="rounded-xl border border-destructive/50 bg-destructive/5 p-3">
          <div className="flex items-start gap-2.5">
            <WarningCircleIcon className="size-4 text-destructive shrink-0 mt-0.5" weight="fill" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-destructive">Cannot Publish</p>
              <ul className="mt-1 space-y-0.5">
                {errors.map((error, index) => (
                  <li key={index} className="text-sm text-destructive/80">
                    • {error}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="rounded-xl border border-amber-500/50 bg-amber-500/5 p-3">
          <div className="flex items-start gap-2.5">
            <WarningIcon className="size-4 text-amber-600 shrink-0 mt-0.5" weight="fill" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-amber-700 dark:text-amber-500">Warning</p>
              <ul className="mt-1 space-y-0.5">
                {warnings.map((warning, index) => (
                  <li key={index} className="text-sm text-amber-600/80 dark:text-amber-500/80">
                    • {warning}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Content Summary Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <ListBulletsIcon className="size-4 text-primary" weight="fill" />
            </div>
            <div>
              <p className="text-sm font-medium">Content</p>
              <p className="text-sm text-muted-foreground">
                Questions and sections in your test
              </p>
            </div>
          </div>
          <Link
            to="/app/tests/$testId/questions"
            params={{ testId }}
            className="text-sm text-primary hover:underline"
          >
            Edit
          </Link>
        </div>
        <div className="px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
            <span className="text-sm font-semibold tabular-nums">{questionCount}</span>
            <span className="text-sm text-muted-foreground">
              {questionCount === 1 ? "question" : "questions"}
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
            <span className="text-sm font-semibold tabular-nums">{sectionCount}</span>
            <span className="text-sm text-muted-foreground">
              {sectionCount === 1 ? "section" : "sections"}
            </span>
          </div>
        </div>
      </div>

      {/* Duration Card - Only show when using section durations */}
      {test?.useSectionDurations && totalSectionDuration > 0 && (
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-lg bg-violet-500/10 flex items-center justify-center">
                <ClockIcon className="size-4 text-violet-600" weight="fill" />
              </div>
              <div>
                <p className="text-sm font-medium">Duration</p>
                <p className="text-sm text-muted-foreground">
                  Time allocated per section
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {sections && sections.length > 1 && (
                <button
                  type="button"
                  onClick={() => setShowSectionBreakdown(!showSectionBreakdown)}
                  className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                >
                  {showSectionBreakdown ? (
                    <CaretDownIcon className="h-3.5 w-3.5" />
                  ) : (
                    <CaretRightIcon className="h-3.5 w-3.5" />
                  )}
                  Details
                </button>
              )}
              <Link
                to="/app/tests/$testId/questions"
                params={{ testId }}
                className="text-sm text-primary hover:underline"
              >
                Edit
              </Link>
            </div>
          </div>
          <div className="px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Total:</span>
              <span className="px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-600 font-medium text-sm">
                {totalSectionDuration} min
              </span>
            </div>
          </div>

          {/* Section breakdown */}
          {showSectionBreakdown && sections && sections.length > 1 && (
            <div className="border-t">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium text-muted-foreground">
                      Section
                    </th>
                    <th className="text-right px-3 py-2 font-medium text-muted-foreground">
                      Duration
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((section, index) => (
                    <tr key={section._id} className="border-t">
                      <td className="px-3 py-2 text-muted-foreground">
                        {index + 1}. {section.title || "Untitled"}
                      </td>
                      <td className="px-3 py-2 text-right text-muted-foreground font-medium tabular-nums">
                        {section.duration || 0} min
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Schedule Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <CalendarCheckIcon className="size-4 text-emerald-600" weight="fill" />
            </div>
            <div>
              <p className="text-sm font-medium">Schedule</p>
              <p className="text-sm text-muted-foreground">
                When the test will be available
              </p>
            </div>
          </div>
          <DialogScheduleLater testId={testId} showSaveOnly>
            <button className="text-sm text-primary hover:underline">
              {hasSchedule ? "Edit" : "Add"}
            </button>
          </DialogScheduleLater>
        </div>
        <div className="px-4 py-3">
          {hasSchedule && scheduledStart && scheduledEnd ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="px-3 py-2 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-0.5">Starts</p>
                  <p className="text-sm font-medium">
                    {format(scheduledStart, "MMM d, yyyy")} · {format(scheduledStart, "h:mm a")}
                  </p>
                </div>
                <div className="px-3 py-2 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-0.5">Ends</p>
                  <p className="text-sm font-medium">
                    {format(scheduledEnd, "MMM d, yyyy")} · {format(scheduledEnd, "h:mm a")}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Duration:</span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 font-medium">
                    {Math.floor(
                      (scheduledEnd.getTime() - scheduledStart.getTime()) /
                        (1000 * 60)
                    )}{" "}
                    min
                  </span>
                </div>
                <button
                  onClick={handleRemoveSchedule}
                  className="text-sm text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
                >
                  <XIcon className="size-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No schedule set — test will be available immediately when published
            </p>
          )}
        </div>
      </div>

      {/* Access Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <ShieldCheckIcon className="size-4 text-amber-600" weight="fill" />
            </div>
            <div>
              <p className="text-sm font-medium">Access</p>
              <p className="text-sm text-muted-foreground">
                Who can take this test
              </p>
            </div>
          </div>
          <Link
            to="/app/tests/$testId/access"
            params={{ testId }}
            className="text-sm text-primary hover:underline"
          >
            Edit
          </Link>
        </div>
        <div className="px-4 py-3 flex items-center gap-2 flex-wrap">
          <span className={`px-2.5 py-1 rounded-lg text-sm font-medium capitalize ${
            accessType === "public"
              ? "bg-emerald-500/10 text-emerald-600"
              : "bg-amber-500/10 text-amber-600"
          }`}>
            {accessType}
          </span>
          {accessType === "private" && (
            <span className="px-2.5 py-1 rounded-lg bg-muted/50 text-sm text-muted-foreground">
              {participantCount} participant{participantCount !== 1 ? "s" : ""}
            </span>
          )}
          {hasPassword && (
            <span className="px-2.5 py-1 rounded-lg bg-muted/50 text-sm text-muted-foreground">
              Password required
            </span>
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
        <div className="rounded-xl border bg-muted/30 p-3">
          <div className="flex items-start gap-2.5">
            <RocketLaunchIcon className="size-4 text-muted-foreground shrink-0 mt-1" weight="fill" />
            <div>
              <p className="text-sm font-medium mb-1.5">After publishing</p>
              <ul className="space-y-1">
                {hasSchedule ? (
                  <>
                    <li className="text-sm text-muted-foreground">• Available at scheduled start time</li>
                    <li className="text-sm text-muted-foreground">• Auto-ends at scheduled end time</li>
                  </>
                ) : (
                  <>
                    <li className="text-sm text-muted-foreground">• Immediately available to participants</li>
                    <li className="text-sm text-muted-foreground">• You'll need to manually stop it</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Actions - Sticky at bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t md:ml-(--sidebar-width)">
        <div className="w-full max-w-xl mx-auto p-3">
          {/* Conditional button rendering based on schedule validity */}
          {scheduleIsValid ? (
            <Button
              onClick={handlePublish}
              disabled={hasErrors || isPublishing}
              className="w-full"
            >
              <RocketLaunchIcon className="size-4" />
              {isPublishing ? "Publishing..." : "Publish"}
            </Button>
          ) : (
            <div className="flex gap-2">
              <DialogStartNow testId={testId}>
                <Button variant="secondary-outline" disabled={hasErrors} className="flex-1">
                  <PlayIcon className="size-4" weight="fill" />
                  Start Now
                </Button>
              </DialogStartNow>

              <DialogScheduleLater testId={testId}>
                <Button disabled={hasErrors} className="flex-1">
                  <CalendarCheckIcon className="size-4" />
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
