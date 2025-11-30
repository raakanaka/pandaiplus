import { Button } from "@/components/ui/button";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { CalendarCheckIcon } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { CircleDashedIcon } from "@phosphor-icons/react/dist/csr/CircleDashed";

const SectionTestFinishedMulti = ({
  isResultShowedImmediately,
  test,
}: {
  isResultShowedImmediately?: boolean;
  test: DataModel["test"]["document"];
}) => {
  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: test._id as Id<"test">,
  });

  const testAttempts = useQuery(api.participant.testAttempt.getByTestId, {
    testId: test._id,
  });

  // Calculate total time taken
  const totalTimeTaken = (() => {
    if (!testAttempts || testAttempts.length === 0) return null;

    const completedAttempts = testAttempts.filter(
      (attempt) => attempt.finishedAt
    );
    if (completedAttempts.length === 0) return null;

    // Find earliest start time and latest finish time
    const startTimes = completedAttempts.map((attempt) => attempt.startedAt);
    const finishTimes = completedAttempts.map(
      (attempt) => attempt.finishedAt!
    );

    const earliestStart = Math.min(...startTimes);
    const latestFinish = Math.max(...finishTimes);

    const durationMs = latestFinish - earliestStart;
    const hours = Math.floor(durationMs / 3600000);
    const minutes = Math.floor((durationMs % 3600000) / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  })();

  // Format time for each section
  const formatTimeTaken = (startedAt: number, finishedAt: number) => {
    const durationMs = finishedAt - startedAt;
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);

    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  // Get section status
  const getSectionStatus = (sectionId: Id<"testSection">) => {
    if (!testAttempts) return { completed: false, time: null };
    const attempt = testAttempts.find(
      (attempt) => attempt.testSectionId === sectionId
    );
    if (!attempt || !attempt.finishedAt) return { completed: false, time: null };
    return {
      completed: true,
      time: formatTimeTaken(attempt.startedAt, attempt.finishedAt),
    };
  };

  // Format submission timestamp
  const submittedAt = (() => {
    if (!testAttempts || testAttempts.length === 0) return null;
    const completedAttempts = testAttempts.filter(
      (attempt) => attempt.finishedAt
    );
    if (completedAttempts.length === 0) return null;

    // Get the latest finish time
    const finishTimes = completedAttempts.map((attempt) => attempt.finishedAt!);
    const latestFinish = Math.max(...finishTimes);

    return new Date(latestFinish).toLocaleString();
  })();

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center overflow-y-auto">
      <div className="text-center space-y-6 max-w-md w-full px-6 py-8">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
          <TrophyIcon className="w-8 h-8 text-emerald-500" weight="fill" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Test Complete!</h2>
          <p className="text-muted-foreground text-sm">
            {isResultShowedImmediately
              ? "Great job! Your results have been recorded successfully."
              : "Great job! Your results have been recorded. Please wait for your instructor to review your answers."}
          </p>
        </div>

        {/* Time Taken */}
        {totalTimeTaken && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-muted/30 text-sm">
            <ClockIcon className="w-4 h-4 text-muted-foreground" />
            <span>Completed in {totalTimeTaken}</span>
          </div>
        )}

        {/* Section Breakdown */}
        {testSections && testSections.length > 0 && (
          <div className="text-left space-y-2">
            <p className="text-xs font-medium text-muted-foreground px-1">
              Section Breakdown
            </p>
            <div className="rounded-lg border divide-y">
              {testSections.map((section) => {
                const status = getSectionStatus(section._id);
                return (
                  <div
                    key={section._id}
                    className="flex items-center justify-between px-3 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      {status.completed ? (
                        <CheckCircleIcon className="w-4 h-4 text-emerald-500" weight="fill" />
                      ) : (
                        <CircleDashedIcon className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className={status.completed ? "" : "text-muted-foreground"}>
                        {section.title || `Section ${section.order}`}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {status.time || "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Submission Info */}
        {submittedAt && (
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <CalendarCheckIcon className="w-4 h-4" />
            <span>Submitted {submittedAt}</span>
          </div>
        )}

        {/* Test Info */}
        <div className="text-left p-4 rounded-lg border bg-muted/20 space-y-2">
          <p className="font-medium text-sm">{test.title || "Untitled Test"}</p>
          {test.description && (
            <p className="text-xs text-muted-foreground line-clamp-3">
              {test.description}
            </p>
          )}
        </div>

        {isResultShowedImmediately && (
          <Button variant="default" className="w-full">
            View Results
          </Button>
        )}
      </div>
    </div>
  );
};

export default SectionTestFinishedMulti;
