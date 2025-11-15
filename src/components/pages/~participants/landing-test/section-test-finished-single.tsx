import { Button } from "@/components/ui/button";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { useDateTimeFormat } from "./date-time-format";

const SectionTestFinishedSingle = ({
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

  // Calculate total time taken for single section
  const totalTimeTaken = (() => {
    if (!testAttempts || testAttempts.length === 0) return null;

    const attempt = testAttempts[0];
    if (!attempt.finishedAt) return null;

    const durationMs = attempt.finishedAt - attempt.startedAt;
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
                <span className="font-medium text-right">{dateTimeFormatted}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Questions:</span>
              <span className="font-medium">{totalQuestions}</span>
            </div>

            {totalTimeTaken && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time Taken:</span>
                <span className="font-medium">{totalTimeTaken}</span>
              </div>
            )}
          </div>
        </div>

        {isResultShowedImmediately ? (
          <Button variant="default" className="mt-6 w-full">
            View Results
          </Button>
        ) : null}
      </div>
    </div>
  );
};

export default SectionTestFinishedSingle;
