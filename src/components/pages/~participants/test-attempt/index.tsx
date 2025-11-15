import SectionNavbar from "./section-navbar";
import { NavigationWarning } from "./navigation-warning";
import type { Id } from "@convex/_generated/dataModel";
import SectionQuestions from "./section-questions";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import { NotFound } from "../../not-found";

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
        testId={testId}
        testAttemptId={testAttemptId}
      />
    </div>
  );
};

export default TestAttemptPage;
