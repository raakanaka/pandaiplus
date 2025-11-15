import { Button } from "@/components/ui/button";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { useDateTimeFormat } from "./date-time-format";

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

  const dateTimeFormatted = useDateTimeFormat(
    test.scheduledStartAt,
    test.scheduledEndAt
  );

  const totalQuestions =
    testSections?.reduce((sum, section) => sum + section.numOfQuestions, 0) ||
    0;

  const completedSections =
    testAttempts?.filter((attempt) => attempt.finishedAt).length || 0;
  const totalSections = testSections?.length || 0;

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

  // Get section time
  const getSectionTime = (sectionId: Id<"testSection">) => {
    if (!testAttempts) return null;
    const attempt = testAttempts.find(
      (attempt) => attempt.testSectionId === sectionId
    );
    if (!attempt || !attempt.finishedAt) return null;
    return formatTimeTaken(attempt.startedAt, attempt.finishedAt);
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
    <div className="h-dvh flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-medium">Test Completed</h1>
        {isResultShowedImmediately ? (
          <p className="text-muted-foreground mt-2">
            Thank you for participating in the test. Your results have been
            recorded successfully.
          </p>
        ) : (
          <p className="text-muted-foreground mt-2">
            Thank you for participating in the test. Your results have been
            recorded successfully. Please wait for the instructor to review your
            answers.
          </p>
        )}

        {/* Test Summary */}
        <div className="mt-6 p-4 border rounded-lg space-y-3">
          <h2 className="text-sm font-medium">Test Summary</h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Test Name:</span>
              <span className="font-medium">{test.title || "Untitled Test"}</span>
            </div>

            {dateTimeFormatted && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Schedule:</span>
                <span className="font-medium text-right">
                  {dateTimeFormatted}
                </span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Questions:</span>
              <span className="font-medium">{totalQuestions}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Sections Completed:</span>
              <span className="font-medium">
                {completedSections} / {totalSections}
              </span>
            </div>

            {totalTimeTaken && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Time:</span>
                <span className="font-medium">{totalTimeTaken}</span>
              </div>
            )}

            {submittedAt && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Submitted At:</span>
                <span className="font-medium text-xs">{submittedAt}</span>
              </div>
            )}
          </div>
        </div>

        {/* Section Breakdown */}
        {testSections && testSections.length > 0 && (
          <div className="mt-4 p-4 border rounded-lg space-y-3">
            <h2 className="text-sm font-medium">Section Breakdown</h2>

            <div className="space-y-2">
              {testSections.map((section) => {
                const sectionTime = getSectionTime(section._id);
                return (
                  <div
                    key={section._id}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="text-muted-foreground">
                      {section.order}. {section.title || `Section ${section.order}`}
                    </span>
                    <span className="font-medium text-xs">
                      {sectionTime || "Not completed"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Test Description */}
        {test.description && (
          <div className="mt-4 p-4 border rounded-lg space-y-2">
            <h2 className="text-sm font-medium">About This Test</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {test.description}
            </p>
          </div>
        )}

        {isResultShowedImmediately ? (
          <Button variant="default" className="mt-6 w-full">
            View Results
          </Button>
        ) : null}
      </div>
    </div>
  );
};

export default SectionTestFinishedMulti;
