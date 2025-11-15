import { cn } from "@/lib/utils";
import SectionQuestionItem from "./section-questions.item";
import { Separator } from "@/components/ui/separator";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import { NotFound } from "../../not-found";
import SectionDurationExpired from "./section-duration-expired";

const SectionQuestions = ({
  className,
  testId,
  testAttemptId,
}: {
  className?: string;
  testId: Id<"test">;
  testAttemptId: Id<"testAttempt">;
}) => {
  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: testAttemptId,
  });

  if (testAttempt === undefined) {
    return <LoadingScreen message="Loading test attempt..." />;
  }

  if (testAttempt === null) {
    return <NotFound />;
  }

  const { questions, isDurationExpired } = testAttempt;

  if (isDurationExpired) {
    return <SectionDurationExpired />;
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-20 container max-w-screen-lg",
        className
      )}
    >
      {questions.map((question) => (
        <SectionQuestionItem key={question._id} question={question} />
      ))}
    </div>
  );
};

export default SectionQuestions;
