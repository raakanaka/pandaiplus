import { Button } from "@/components/ui/button";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { useDateTimeFormat } from "./date-time-format";
import { useCountdown } from "@/hooks/use-countdown";

const SectionMultiSection = ({
  test,
}: {
  test: DataModel["test"]["document"];
}) => {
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

  return (
    <div className="bg-background container max-w-lg rounded-lg mt-10 md:mt-[15vh] p-4">
      <h1 className="text-xl font-medium tracking-tight">
        {test?.title || "Untitled Test"}
      </h1>
      <div className="flex flex-row gap-x-4 flex-wrap items-center mt-2 mb-4">
        <p className="text-sm text-muted-foreground">{dateTimeFormatted}</p>

        <p className="text-sm text-muted-foreground">
          {testSections?.reduce(
            (sum, section) => sum + section.numOfQuestions,
            0
          ) || 0}{" "}
          Questions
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

      {/* Sections */}
      <div className="flex flex-col gap-2 mb-4">
        {testSections?.map((section) => (
          <div
            key={section._id}
            className="bg-background p-3 border border-dashed rounded-lg flex flex-row items-center justify-between"
          >
            <div className="flex flex-col">
              <p className="text-sm font-medium">{section.order}. {section.title || `Section ${section.order}`}</p>
              <p className="text-sm text-muted-foreground">
                {section.duration ? `${section.duration} minutes` : "N/A"} • {section.numOfQuestions} questions
              </p>
            </div>
            <div className="flex flex-row items-center gap-3 justify-end">
              <p className="text-xs text-muted-foreground">Ends in 10m 10s</p>
              <Button variant="outline" size="sm">
                Start
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-row items-center gap-4">
        {!isStarted ? (
          <p className="text-sm text-muted-foreground">Starts in: {startIn}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Ends in: {endIn}</p>
        )}
      </div>
    </div>
  );
};

export default SectionMultiSection;
