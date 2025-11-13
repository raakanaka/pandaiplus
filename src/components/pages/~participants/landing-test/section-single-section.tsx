import { Button } from "@/components/ui/button";
import { useCountdown } from "@/hooks/use-countdown";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { LockSimpleIcon } from "@phosphor-icons/react/dist/csr/LockSimple";
import { useQuery } from "convex-helpers/react/cache";
import { useMemo } from "react";

const SectionSingleSection = ({ testId }: { testId: Id<"test"> }) => {
  const test = useQuery(api.participant.test.getById, {
    id: testId as Id<"test">,
  });

  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  if (test === undefined) {
    return null;
  }

  const dateTimeFormatted = useMemo(() => {
    if (!test.scheduledStartAt || !test.scheduledEndAt) return "";

    const startDate = new Date(test.scheduledStartAt);
    const endDate = new Date(test.scheduledEndAt);

    const startDay = startDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    const endDay = endDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

    const startTime = startDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const endTime = endDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    // Check if same day
    if (startDate.toDateString() === endDate.toDateString()) {
      return `${startDay} • ${startTime} - ${endTime}`;
    } else {
      return `${startDay} • ${startTime} - ${endDay} • ${endTime}`;
    }
  }, [test.scheduledStartAt, test.scheduledEndAt]);

  const { timeLeft: startIn, isExpired: isStarted } = useCountdown(
    test.scheduledStartAt
  );
  const { timeLeft: endIn, isExpired: isFinished } = useCountdown(
    test.scheduledEndAt
  );

  return (
    <section className="p-4 container max-w-lg rounded-lg mt-10 md:mt-[25vh]">
      <h1 className="text-xl font-medium tracking-tight">
        {test.title || "Untitled Test"}
      </h1>
      <div className="flex flex-row gap-x-4 flex-wrap items-center mt-2 mb-4">
        {/* Show total questions only if single section */}
        {/* Date and Time for same day test */}
        <p className="text-sm text-muted-foreground">{dateTimeFormatted}</p>

        <p className="text-sm text-muted-foreground">
          {testSections?.at(0)?.numOfQuestions || 0} Questions
        </p>
      </div>

      {/* Description if available */}
      <div className="mb-4 hidden">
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

      <Button variant={isStarted ? "default" : "outline"} className="w-max">
        {isStarted ? "Start Test" : <> <LockSimpleIcon /> {"Start in: " + startIn}</>}
      </Button>

      {isStarted && !isFinished && (
        <p className="text-sm text-muted-foreground mt-2">
          End in: {endIn}
        </p>
      )}
    </section>
  );
};

export default SectionSingleSection;
