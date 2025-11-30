import { Button } from "@/components/ui/button";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { useDateTimeFormat } from "./date-time-format";
import { useCountdown } from "@/hooks/use-countdown";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { LockSimpleIcon } from "@phosphor-icons/react/dist/csr/LockSimple";
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";

// Helper component to show section duration countdown
const SectionTimer = ({
  startedAt,
  durationMinutes,
}: {
  startedAt: number;
  durationMinutes: number;
}) => {
  const durationMs = durationMinutes * 60 * 1000;
  const expiresAt = startedAt + durationMs;

  const { timeLeft, isExpired } = useCountdown(expiresAt);

  if (isExpired) {
    return <p className="text-xs text-destructive">Time expired</p>;
  }

  return <p className="text-xs text-muted-foreground">{timeLeft}</p>;
};

const SectionMultiSection = ({
  test,
}: {
  test: DataModel["test"]["document"];
}) => {
  const navigate = useNavigate();

  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: test._id as Id<"test">,
  });

  const testAttempts = useQuery(api.participant.testAttempt.getByTestId, {
    testId: test._id,
  });

  const { mutateAsync: startAttempt, isPending: isStartingAttempt } =
    useMutation({
      mutationFn: useConvexMutation(api.participant.testAttempt.start),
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

  const handleStartSection = async (testSectionId: Id<"testSection">) => {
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
        toast.error(getErrorMessage(error, "Failed to start test attempt"));
      });
  };

  // Get attempt status for each section
  const getSectionStatus = (sectionId: Id<"testSection">) => {
    if (!testAttempts) return null;

    const attempt = testAttempts.find(
      (attempt) => attempt.testSectionId === sectionId
    );

    if (!attempt) return null;

    return {
      isFinished: !!attempt.finishedAt,
      isInProgress: !attempt.finishedAt,
      attemptId: attempt._id,
      startedAt: attempt.startedAt,
      finishedAt: attempt.finishedAt,
    };
  };

  // Format time taken for completed sections
  const formatTimeTaken = (startedAt: number, finishedAt: number) => {
    const durationMs = finishedAt - startedAt;
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);

    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  return (
    <div className="bg-background container max-w-screen-sm mt-[10vh] md:mt-[15vh] p-4">
      {/* Timer */}
      <div className="flex flex-row items-center gap-4">
        {!isStarted ? (
          <p className="text-sm text-primary mb-2">Starts in: {startIn}</p>
        ) : !isFinished ? (
          <p className="text-sm text-primary mb-2">Ends in: {endIn}</p>
        ) : (
          <p className="text-sm text-destructive mb-2">Test has ended</p>
        )}
      </div>

      <h1 className="md:text-2xl text-xl font-medium tracking-tight text-pretty">
        {test?.title || "Untitled Test"}
      </h1>
      <div className="flex flex-row gap-x-4 flex-wrap items-center mt-2 mb-4">
        {dateTimeFormatted ? (
          <p className="text-sm text-muted-foreground">{dateTimeFormatted}</p>
        ) : null}

        <p className="text-sm text-muted-foreground">
          {testSections?.reduce(
            (sum, section) => sum + section.numOfQuestions,
            0
          ) || 0}{" "}
          Questions
        </p>

        <p className="text-sm text-muted-foreground">
          {testSections?.length || 0} Sections
        </p>
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-2 mb-4">
        {testSections?.map((section) => {
          const sectionStatus = getSectionStatus(section._id);

          return (
            <Item key={section._id} variant={"outline"}>
              <ItemContent>
                <ItemTitle>
                  {section.order}. {section.title || `Section ${section.order}`}
                </ItemTitle>
                <ItemDescription>
                  {section.duration
                    ? `${section.duration} minutes`
                    : "No time limit"}{" "}
                  • {section.numOfQuestions} questions
                </ItemDescription>
              </ItemContent>
              <ItemActions className="flex flex-row gap-4">
                {test.useSectionDurations &&
                  section.duration &&
                  sectionStatus?.isInProgress &&
                  sectionStatus.startedAt && (
                    <SectionTimer
                      startedAt={sectionStatus.startedAt}
                      durationMinutes={section.duration}
                    />
                  )}
                {sectionStatus?.isFinished &&
                  sectionStatus.finishedAt &&
                  sectionStatus.startedAt && (
                    <p className="text-xs text-muted-foreground">
                      Completed in{" "}
                      {formatTimeTaken(
                        sectionStatus.startedAt,
                        sectionStatus.finishedAt
                      )}
                    </p>
                  )}
                <Button
                  variant={
                    sectionStatus?.isFinished
                      ? "outline"
                      : sectionStatus?.isInProgress
                        ? "default"
                        : "outline"
                  }
                  size="sm"
                  loading={
                    testAttempts === undefined || testSections === undefined || isStartingAttempt
                  }
                  onClick={() => handleStartSection(section._id)}
                  disabled={
                    sectionStatus?.isFinished || isFinished || !isStarted
                  }
                >
                  {isStarted ? (
                    sectionStatus?.isFinished ? (
                      "Completed"
                    ) : sectionStatus?.isInProgress ? (
                      "Resume"
                    ) : (
                      "Start"
                    )
                  ) : (
                    <>
                      <LockSimpleIcon /> Locked
                    </>
                  )}
                </Button>
              </ItemActions>
            </Item>
          );
        })}
      </div>

      {/* Description if available */}
      <div className="mt-6 hidden">
        <h1 className="text-sm font-medium mb-2">Description</h1>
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
    </div>
  );
};

export default SectionMultiSection;
