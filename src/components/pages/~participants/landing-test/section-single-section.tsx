import { Button } from "@/components/ui/button";
import { useCountdown } from "@/hooks/use-countdown";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { LockSimpleIcon } from "@phosphor-icons/react/dist/csr/LockSimple";
import { useQuery } from "convex-helpers/react/cache";
import { useDateTimeFormat } from "./date-time-format";
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";

const SectionSingleSection = ({
  test,
}: {
  test: DataModel["test"]["document"];
}) => {
  const navigate = useNavigate();

  const testAttempts = useQuery(api.participant.testAttempt.getByTestId, {
    testId: test._id,
  });

  const { mutateAsync: startAttempt, isPending: isStartingAttempt } =
    useMutation({
      mutationFn: useConvexMutation(api.participant.testAttempt.start),
    });

  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: test._id as Id<"test">,
  });

  const dateTimeFormatted = useDateTimeFormat(
    test.scheduledStartAt,
    test.scheduledEndAt
  );

  const { timeLeft: startIn, isExpired: isStarted } = useCountdown(
    test.scheduledStartAt
  );

  const { timeLeft: endIn, isExpired: isFinished } = useCountdown(
    test.scheduledEndAt
  );

  const isAttemptFinished = testAttempts?.some(attempt => attempt.finishedAt);

  return (
    <section className="p-4 container max-w-xl md:text-center flex flex-col md:items-center justify-center h-[calc(100vh-64px)] gap-2">
      <h1 className="text-xl md:text-4xl font-medium">
        {test.title || "Untitled Test"}
      </h1>

      <div className="flex flex-row gap-x-4 flex-wrap items-center md:justify-center mt-2 mb-4">
        {dateTimeFormatted ? (
          <p className="text-sm text-muted-foreground">{dateTimeFormatted}</p>
        ) : null}

        <p className="text-sm text-muted-foreground">
          {testSections?.at(0)?.numOfQuestions || 0} Questions
        </p>
      </div>

      {/* Description if available */}
      <div className="mb-4 border p-4 w-full hidden">
        <p className="text-sm text-muted-foreground line-clamp-2">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Esse possimus
          quod ex id nostrum! Corrupti minus molestiae dolore asperiores optio,
          quia sint facilis labore, consectetur, corporis aperiam suscipit
          tenetur dolor.
        </p>
        <button className="text-sm text-foreground" type="button">
          See more
        </button>
      </div>

      <Button
        variant={isStarted ? "default" : "outline"}
        className="w-max"
        loading={testAttempts === undefined || isStartingAttempt}
        onClick={async () => {
          // Prevent multiple attempts
          const testSectionId = testSections?.at(0)?._id;
          if (!testSectionId) {
            toast.error("Test section not found");
            return;
          }

          // Prevent attempt if test is still in scheduled time
          if (!isStarted) {
            toast.error("Test is not yet started");
            return;
          }

          // Start attempt
          await startAttempt({
            testSectionId,
          })
            .then((result) => {
              navigate({
                to: "/s/$testId/attempt",
                params: { testId: test._id },
                search: { testAttemptId: result._id },
              });
            })
            .catch((error) => {
              toast.error(
                getErrorMessage(error, "Failed to start test attempt")
              );
            });
        }}
        disabled={isAttemptFinished}
      >
        {isStarted ? (
          testAttempts && testAttempts.length > 0 ? (
            testAttempts.some((attempt) => attempt.finishedAt) ? (
              "Test Completed"
            ) : (
              "Resume Test"
            )
          ) : (
            "Start Test"
          )
        ) : (
          <>
            <LockSimpleIcon /> Starts in: {startIn}
          </>
        )}
      </Button>

      {test.scheduledEndAt
        ? isStarted &&
          !isFinished && (
            <p className="text-sm text-muted-foreground mt-2">
              Ends in: {endIn}
            </p>
          )
        : null}
    </section>
  );
};

export default SectionSingleSection;
