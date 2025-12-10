import SectionNavbar from "./section-navbar";
import { NavigationWarning } from "./navigation-warning";
import type { Id } from "@convex/_generated/dataModel";
import SectionQuestions from "./section-questions";
import TimeAndDate from "../time-and-date";
import { Button } from "@/components/ui/button";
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
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import { NotFound } from "../../not-found";
import { PauseCircleIcon } from "@phosphor-icons/react/dist/csr/PauseCircle";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { FlagIcon } from "@phosphor-icons/react/dist/csr/Flag";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import SectionFinished from "./section-finished";
import { motion, AnimatePresence } from "motion/react";
import usePresence from "@convex-dev/presence/react";
import { useCountdown } from "@/hooks/use-countdown";

const TestAttemptPage = ({
  testId,
  testAttemptId,
}: {
  testId: Id<"test">;
  testAttemptId: Id<"testAttempt">;
}) => {
  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: testAttemptId,
  });

  const test = useQuery(api.participant.test.getById, {
    id: testId,
  });

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, {
    testAttemptId: testAttemptId,
  });

  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: testId,
  });

  // Track participant presence for real-time monitoring
  usePresence(
    api.presence,
    testId, // room = test ID
    testAttempt?.participantId ?? "" // user = participant ID,
  );

  if (testAttempt === undefined || test === undefined || answers === undefined || testSections === undefined) {
    return <LoadingScreen message="Loading test attempt..." />;
  }

  if (testAttempt === null || test === null) {
    return <NotFound />;
  }

  if (testAttempt.finishedAt){
    return <SectionFinished testId={testId} organizationId={test.organizationId} />;
  }

  const currentSection = testSections.find(
    (section) => section._id === testAttempt.testSectionId
  );

  // Calculate remaining time
  let endTime: number | undefined;
  if (test.useSectionDurations && currentSection?.duration) {
    const sectionEndTime = testAttempt.startedAt + (currentSection.duration * 60 * 1000);
    endTime = sectionEndTime;
  }
  if (test.scheduledEndAt) {
    if (!endTime || test.scheduledEndAt < endTime) {
      endTime = test.scheduledEndAt;
    }
  }

  // Calculate progress
  const totalQuestions = testAttempt.questions.length;
  const answeredQuestions = answers.filter(
    (a) => (a.answerOptions && a.answerOptions.length > 0) || (a.answerText && a.answerText.trim() !== "")
  ).length;
  const flaggedQuestions = answers.filter((a) => a.isFlagged).length;

  return (
    <div className="select-none">
      <NavigationWarning />

      {/* Pause Overlay */}
      <AnimatePresence>
        {test?.pausedAt && <PauseOverlay />}
      </AnimatePresence>

      <SectionNavbar testId={testId} testAttemptId={testAttemptId} />
      <SectionQuestions
        className="my-20 min-h-[calc(100vh-23rem)]"
        testAttemptId={testAttemptId}
      />
      <div className="flex flex-col items-center justify-center py-4 gap-3">
        <FinishEarly
          testAttemptId={testAttemptId}
          totalQuestions={totalQuestions}
          answeredQuestions={answeredQuestions}
          flaggedQuestions={flaggedQuestions}
          endTime={endTime}
        />
        <TimeAndDate />
      </div>
    </div>
  );
};

const PauseOverlay = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 10 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="text-center space-y-4 max-w-md px-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
          className="mx-auto w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center"
        >
          <PauseCircleIcon className="w-8 h-8 text-amber-500" weight="fill" />
        </motion.div>
        <h2 className="text-xl font-semibold">Test Paused</h2>
        <p className="text-muted-foreground text-sm">
          The test has been temporarily paused by the organizer. Please wait while they resume the test. Your progress has been saved.
        </p>
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span>Waiting for organizer to resume...</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

const FinishEarly = ({
  testAttemptId,
  totalQuestions,
  answeredQuestions,
  flaggedQuestions,
  endTime,
}: {
  testAttemptId: Id<"testAttempt">;
  totalQuestions: number;
  answeredQuestions: number;
  flaggedQuestions: number;
  endTime?: number;
}) => {
  const { mutateAsync: finish, isPending: isFinishing } = useMutation({
    mutationFn: useConvexMutation(api.participant.testAttempt.finish),
  });
  const { timeLeft } = useCountdown(endTime);
  const progressPercent = totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;
  const unansweredCount = totalQuestions - answeredQuestions;

  return (
    <div className="container max-w-screen-md px-4">
      <div className="border rounded-xl p-4 bg-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Stats */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="size-4 text-emerald-500" weight="fill" />
              <span className="text-muted-foreground">
                <span className="font-medium text-foreground">{answeredQuestions}</span>
                <span className="text-muted-foreground">/{totalQuestions} answered</span>
              </span>
            </div>
            {flaggedQuestions > 0 && (
              <div className="flex items-center gap-2">
                <FlagIcon className="size-4 text-amber-500" weight="fill" />
                <span className="text-muted-foreground">
                  <span className="font-medium text-foreground">{flaggedQuestions}</span> flagged
                </span>
              </div>
            )}
            {timeLeft && (
              <div className="flex items-center gap-2">
                <ClockIcon className="size-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  <span className="font-medium text-foreground">{timeLeft}</span> left
                </span>
              </div>
            )}
          </div>

          {/* Finish Button */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                Finish Test
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Ready to submit?</AlertDialogTitle>
                <AlertDialogDescription className="space-y-3">
                  <span className="block">
                    You've answered <span className="font-medium text-foreground">{answeredQuestions}</span> of{" "}
                    <span className="font-medium text-foreground">{totalQuestions}</span> questions ({progressPercent}%).
                  </span>
                  {unansweredCount > 0 && (
                    <span className="block text-amber-600">
                      {unansweredCount} question{unansweredCount > 1 ? "s" : ""} still unanswered.
                    </span>
                  )}
                  {flaggedQuestions > 0 && (
                    <span className="block text-amber-600">
                      {flaggedQuestions} question{flaggedQuestions > 1 ? "s" : ""} flagged for review.
                    </span>
                  )}
                  <span className="block">
                    Once submitted, you won't be able to make any changes.
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Review Answers</AlertDialogCancel>
                <AlertDialogAction
                  onClick={async () => {
                    await finish({ id: testAttemptId });
                  }}
                  disabled={isFinishing}
                >
                  {isFinishing ? "Submitting..." : "Submit Test"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAttemptPage;
