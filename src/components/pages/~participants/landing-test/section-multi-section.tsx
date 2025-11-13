import { Button } from "@/components/ui/button";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";

const SectionMultiSection = ({ testId }: { testId: Id<"test"> }) => {
  const test = useQuery(api.participant.test.getById, {
    id: testId as Id<"test">,
  });

  return (
    <div className="bg-background container max-w-lg rounded-lg mt-10 md:mt-[15vh] p-4">
      <h1 className="text-xl font-medium tracking-tight">
        Ujian Tengah Semester
      </h1>
      <div className="flex flex-row gap-x-2 flex-wrap items-center mt-2">
        {/* Show total questions only if single section */}
        {/* Date and Time for same day test */}
        <p className="text-sm text-muted-foreground">
          Thursday, November 13 • 4:00 - 4:15pm
        </p>

        {/* Date and Time for different day test */}
        {/* <p className="text-sm text-muted-foreground mt-2">
      Thursday, November 13 • 4:00 - Friday, November 14 • 4:15pm
    </p> */}
      </div>
      <p className="text-sm text-muted-foreground mt-1 mb-4">{4} Questions</p>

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
        <div className="bg-background p-3 border border-dashed rounded-lg flex flex-row items-center justify-between">
          <div className="flex flex-col">
            <p className="text-sm font-medium">Section 1</p>
            <p className="text-sm text-muted-foreground">
              {" "}
              20 minutes • 10 questions
            </p>
          </div>
          <div className="flex flex-row items-center gap-3 justify-end">
            <p className="text-xs text-muted-foreground">10m 10s</p>
            <Button variant="outline" size="sm">
              Start
            </Button>
          </div>
        </div>
        <div className="bg-background p-3 border border-dashed rounded-lg flex flex-row items-center justify-between">
          <div className="flex flex-col">
            <p className="text-sm font-medium">Section 1</p>
            <p className="text-sm text-muted-foreground">10 questions </p>
          </div>
          <Button variant="outline" size="sm">
            Start
          </Button>
        </div>
        <div className="bg-background p-3 border border-dashed rounded-lg flex flex-row items-center justify-between">
          <div className="flex flex-col">
            <p className="text-sm font-medium">Section 1</p>
            <p className="text-sm text-muted-foreground">10 questions</p>
          </div>
          <Button variant="outline" size="sm">
            Start
          </Button>
        </div>
      </div>

      <div className="flex flex-row items-center gap-4">
        <p className="text-sm text-muted-foreground">Start in: 10m 10s</p>
      </div>
    </div>
  );
};

export default SectionMultiSection;
