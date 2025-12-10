import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { CalendarCheckIcon } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/csr/RocketLaunch";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { DialogStartNow } from "@/components/shared/dialog-start-now";
import { DialogScheduleLater } from "@/components/shared/dialog-schedule-later";
import { EditTitleDialog } from "@/components/pages/test-details/edit-title-dialog";
import LayoutTransition from "@/components/layout/layout-transition";
import { useSidebar } from "@/components/ui/sidebar";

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
  const { state: sidebarState, isMobile } = useSidebar();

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
  const toggleUseSectionDurations = useMutation(
    api.organizer.test.toggleUseSectionDurations
  ).withOptimisticUpdate((localStore, args) => {
    const currentValue = localStore.getQuery(api.organizer.test.getTestById, {
      testId: args.testId,
    });
    if (!currentValue) return;
    localStore.setQuery(
      api.organizer.test.getTestById,
      { testId: args.testId },
      {
        ...currentValue,
        useSectionDurations: args.useSectionDurations,
      }
    );
  });
  const updateSection = useMutation(api.organizer.testSection.update);
  const toggleResultsReleased = useMutation(
    api.organizer.test.toggleResultsReleased
  ).withOptimisticUpdate((localStore, args) => {
    const currentValue = localStore.getQuery(api.organizer.test.getTestById, {
      testId: args.testId,
    });
    if (!currentValue) return;
    localStore.setQuery(
      api.organizer.test.getTestById,
      { testId: args.testId },
      {
        ...currentValue,
        resultsReleased: args.resultsReleased,
      }
    );
  });

  // Local duration state for editing
  const [localDurations, setLocalDurations] = useState<Record<string, number | undefined>>({});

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
  // Calculate total duration using local values when available
  const totalSectionDuration =
    sections?.reduce((sum, s) => {
      const duration = localDurations[s._id] !== undefined
        ? localDurations[s._id] || 0
        : s.duration || 0;
      return sum + duration;
    }, 0) || 0;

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

  // Calculate schedule window in minutes
  const scheduleWindowMinutes = hasSchedule && scheduledStart && scheduledEnd
    ? Math.floor((scheduledEnd.getTime() - scheduledStart.getTime()) / (1000 * 60))
    : null;

  // Check if durations exceed schedule
  const durationExceedsSchedule =
    test?.useSectionDurations &&
    scheduleWindowMinutes !== null &&
    totalSectionDuration > scheduleWindowMinutes;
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

  // Handle duration change with auto-save
  const handleDurationChange = useCallback(
    async (sectionId: string, value: string) => {
      const section = sections?.find((s) => s._id === sectionId);
      if (!section) return;

      const numValue = value === "" ? undefined : parseInt(value, 10);
      setLocalDurations((prev) => ({ ...prev, [sectionId]: numValue }));

      // Auto-save after a short delay
      if (numValue !== undefined && !isNaN(numValue) && numValue >= 0) {
        try {
          await updateSection({
            sectionId: sectionId as Id<"testSection">,
            data: {
              title: section.title || "",
              duration: numValue,
            },
          });
        } catch (error) {
          console.error("Failed to update section duration:", error);
        }
      }
    },
    [sections, updateSection]
  );

  const handleToggleSectionDurations = async (enabled: boolean) => {
    try {
      await toggleUseSectionDurations({
        testId: testId as Id<"test">,
        useSectionDurations: enabled,
      });

      // When disabling, reset all section durations to null
      if (!enabled && sections) {
        await Promise.all(
          sections.map((section) =>
            updateSection({
              sectionId: section._id,
              data: {
                title: section.title || "",
                duration: undefined,
              },
            })
          )
        );
        setLocalDurations({});
      }

      toast.success(
        enabled
          ? "Section durations enabled"
          : "Section durations disabled"
      );
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update duration mode");
      toast.error(errorMessage);
    }
  };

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

  const handleToggleResultsReleased = async (enabled: boolean) => {
    try {
      await toggleResultsReleased({
        testId: testId as Id<"test">,
        resultsReleased: enabled,
      });
      toast.success(
        enabled
          ? "Results will be visible to participants"
          : "Results hidden from participants"
      );
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update results visibility");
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
      <AnimatePresence>
        {errors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden -mt-3 first:mt-0"
          >
            <div className="pt-3">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warnings */}
      <AnimatePresence>
        {warnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden -mt-3 first:mt-0"
          >
            <div className="pt-3">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Summary Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        {sectionCount <= 1 ? (
          // Single section - compact row
          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <ListBulletsIcon className="size-4 text-primary" weight="fill" />
              </div>
              <p className="text-sm font-medium">Content</p>
              <span className="px-2 py-0.5 rounded-md bg-muted/50 text-xs text-muted-foreground">
                {questionCount} {questionCount === 1 ? "question" : "questions"}
              </span>
            </div>
            <Link
              to="/app/tests/$testId/questions"
              params={{ testId }}
              className="text-sm text-primary hover:underline shrink-0"
            >
              Edit
            </Link>
          </div>
        ) : (
          // Multiple sections - expanded view
          <>
            <div className="px-4 py-3 border-b flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <ListBulletsIcon className="size-4 text-primary" weight="fill" />
                </div>
                <p className="text-sm font-medium">Content</p>
              </div>
              <Link
                to="/app/tests/$testId/questions"
                params={{ testId }}
                className="text-sm text-primary hover:underline"
              >
                Edit
              </Link>
            </div>
            <div className="px-4 py-3">
              <div className="space-y-0">
                {sections?.map((section, index) => {
                const currentDuration =
                  localDurations[section._id] !== undefined
                    ? localDurations[section._id]
                    : section.duration;

                return (
                  <div
                    key={section._id}
                    className="flex items-center justify-between h-10 border-b last:border-0"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm text-muted-foreground w-5">{index + 1}.</span>
                      <span className="text-sm truncate">{section.title || `Section ${index + 1}`}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-24 flex justify-end">
                        <Badge variant="secondary">
                          {section.numOfQuestions || 0} {(section.numOfQuestions || 0) === 1 ? "question" : "questions"}
                        </Badge>
                      </div>
                      <AnimatePresence>
                        {test?.useSectionDurations && (
                          <motion.div
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.15 }}
                            className="flex items-center gap-1 overflow-hidden"
                          >
                            <Input
                              type="number"
                              min="1"
                              placeholder="0"
                              value={currentDuration ?? ""}
                              onChange={(e) => handleDurationChange(section._id, e.target.value)}
                              className="w-14 h-7 text-sm text-right px-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <span className="text-xs text-muted-foreground w-6">min</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
              {/* Total row */}
              <div className="flex items-center justify-between h-10 mt-1">
                <span className="text-sm font-medium">Total</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 flex justify-end">
                    <Badge variant="outline">
                      {questionCount} {questionCount === 1 ? "question" : "questions"}
                    </Badge>
                  </div>
                  <AnimatePresence>
                    {test?.useSectionDurations && (
                      <motion.div
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center gap-1 overflow-hidden"
                      >
                        <span className={`w-14 h-7 text-sm text-right flex items-center justify-end tabular-nums ${
                          durationExceedsSchedule ? "text-destructive font-medium" : ""
                        }`}>
                          {totalSectionDuration}
                        </span>
                        <span className="text-xs text-muted-foreground w-6">min</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              {/* Inline error when duration exceeds schedule */}
              <AnimatePresence>
                {durationExceedsSchedule && scheduleWindowMinutes !== null && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="text-xs text-destructive pt-2">
                      Exceeds schedule by {totalSectionDuration - scheduleWindowMinutes} min
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            </div>
            {/* Section Duration Toggle */}
            <div className="px-4 py-2.5 border-t bg-muted/30 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Time limits per section</span>
              <Switch
                checked={test?.useSectionDurations ?? false}
                onCheckedChange={handleToggleSectionDurations}
              />
            </div>
          </>
        )}
      </div>

      {/* Schedule Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        {hasSchedule && scheduledStart && scheduledEnd ? (
          <>
            <div className="px-4 py-3 border-b flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="size-9 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <CalendarCheckIcon className="size-4 text-emerald-600" weight="fill" />
                </div>
                <p className="text-sm font-medium shrink-0">Schedule</p>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 text-xs font-medium">
                  {Math.floor(
                    (scheduledEnd.getTime() - scheduledStart.getTime()) /
                      (1000 * 60)
                  )}{" "}
                  min
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button className="text-sm text-muted-foreground hover:text-destructive transition-colors">
                      Remove
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remove schedule?</AlertDialogTitle>
                      <AlertDialogDescription>
                        The test will be available immediately when published, with no automatic end time.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleRemoveSchedule}>
                        Remove
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <DialogScheduleLater testId={testId} showSaveOnly>
                  <button className="text-sm text-primary hover:underline">
                    Edit
                  </button>
                </DialogScheduleLater>
              </div>
            </div>
            <div className="px-4 py-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="px-3 py-2 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-0.5">Starts</p>
                  <p className="text-sm font-medium">
                    {format(scheduledStart, "MMM d, yyyy")} · {format(scheduledStart, "h:mm a")}
                  </p>
                </div>
                <div className="px-3 py-2 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-0.5">Ends</p>
                  <p className="text-sm font-medium">
                    {format(scheduledEnd, "MMM d, yyyy")} · {format(scheduledEnd, "h:mm a")}
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                <CalendarCheckIcon className="size-4 text-emerald-600" weight="fill" />
              </div>
              <p className="text-sm font-medium">Schedule</p>
              <span className="px-2 py-0.5 rounded-md bg-muted/50 text-xs text-muted-foreground">
                Not set
              </span>
            </div>
            <DialogScheduleLater testId={testId} showSaveOnly>
              <button className="text-sm text-primary hover:underline shrink-0">
                Add
              </button>
            </DialogScheduleLater>
          </div>
        )}
      </div>

      {/* Access Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="size-9 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
              <ShieldCheckIcon className="size-4 text-amber-600" weight="fill" />
            </div>
            <p className="text-sm font-medium shrink-0">Access</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize ${
                accessType === "public"
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-amber-500/10 text-amber-600"
              }`}>
                {accessType}
              </span>
              {accessType === "private" && (
                <span className="px-2 py-0.5 rounded-md bg-muted/50 text-xs text-muted-foreground">
                  {participantCount} participant{participantCount !== 1 ? "s" : ""}
                </span>
              )}
              {hasPassword && (
                <span className="px-2 py-0.5 rounded-md bg-muted/50 text-xs text-muted-foreground">
                  Password
                </span>
              )}
            </div>
          </div>
          <Link
            to="/app/tests/$testId/share"
            params={{ testId }}
            className="text-sm text-primary hover:underline shrink-0"
          >
            Edit
          </Link>
        </div>
      </div>

      {/* Results Visibility Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
              <ChartBarIcon className="size-4 text-blue-600" weight="fill" />
            </div>
            <p className="text-sm font-medium">Results Visibility</p>
          </div>
          <Switch
            checked={test?.resultsReleased ?? true}
            onCheckedChange={handleToggleResultsReleased}
            className="shrink-0"
          />
        </div>
      </div>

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
      <div
        className="fixed bottom-0 right-0 bg-background/80 backdrop-blur-sm border-t transition-[left] duration-200"
        style={{
          left: isMobile ? 0 : sidebarState === "expanded" ? "var(--sidebar-width)" : "var(--sidebar-width-icon)",
        }}
      >
        <div className="w-full max-w-xl mx-auto px-4 py-3">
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
