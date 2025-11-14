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
    <div className="bg-background container max-w-lg rounded-lg mt-[10vh] md:mt-[15vh] p-4">
      {/* Timer */}
      <div className="flex flex-row items-center gap-4">
        {!isStarted ? (
          <p className="text-sm text-primary mb-2">Starts in: {startIn}</p>
        ) : (
          <p className="text-sm text-primary mb-2">Ends in: {endIn}</p>
        )}
      </div>

      <h1 className="md:text-2xl text-xl font-medium tracking-tight text-pretty">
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

      {/* Sections */}
      <div className="flex flex-col gap-2 mb-4">
        {testSections?.map((section) => (
          <Item variant={"outline"}>
            <ItemContent>
              <ItemTitle>
                {section.order}. {section.title || `Section ${section.order}`}
              </ItemTitle>
              <ItemDescription>
                {section.duration
                  ? `${section.duration} minutes`
                  : "No duration"}{" "}
                • {section.numOfQuestions} questions
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <p className="text-xs text-muted-foreground">Ends in 10m 10s</p>
              <Button variant="outline" size="sm">
                Start
              </Button>
            </ItemActions>
          </Item>
        ))}
      </div>

      {/* Description if available */}
      <div className="mt-6">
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
