import SectionNavbar from "./section-navbar";
import { NavigationWarning } from "./navigation-warning";
import type { Id } from "@convex/_generated/dataModel";
import SectionQuestions from "./section-questions";

const TestAttemptPage = ({
  testId,
  testAttemptId,
}: {
  testId: Id<"test">;
  testAttemptId: Id<"testAttempt">;
}) => {

  return (
    <div>
      <NavigationWarning />
      <SectionNavbar testId={testId} />
      <SectionQuestions
        className="my-20"
        testAttemptId={testAttemptId}
      />
    </div>
  );
};

export default TestAttemptPage;
