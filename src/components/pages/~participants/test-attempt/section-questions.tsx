import { cn } from "@/lib/utils";
import SectionQuestionItem from "./section-questions.item";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import { NotFound } from "../../not-found";
import SectionDurationExpired from "./section-duration-expired";

const SectionQuestions = ({
  className,
  testAttemptId,
}: {
  className?: string;
  testAttemptId: Id<"testAttempt">;
}) => {
  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: testAttemptId,
  });

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, {
    testAttemptId: testAttemptId,
  });

  if (testAttempt === undefined || answers === undefined) {
    return <LoadingScreen message="Loading test attempt..." />;
  }

  if (testAttempt === null) {
    return <NotFound />;
  }

  const { questions, isDurationExpired, testId } = testAttempt;

  if (isDurationExpired) {
    return <SectionDurationExpired testId={testId} />;
  }

  const answersByQuestionId = new Map(
    answers.map((answer) => [answer.questionId, answer])
  );

  return (
    <div
      className={cn(
        "flex flex-col gap-20 container max-w-screen-md",
        className
      )}
    >
      {questions.map((question, index) => {
        const answer = answersByQuestionId.get(question._id);
        return (
          <SectionQuestionItem
            key={question._id}
            question={question}
            answer={answer}
            testAttemptId={testAttemptId}
            questionNumber={index + 1}
          />
        );
      })}
    </div>
  );
};

export default SectionQuestions;
