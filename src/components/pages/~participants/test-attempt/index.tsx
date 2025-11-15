import SectionNavbar from "./section-navbar";
import { NavigationWarning } from "./navigation-warning";
import type { Id } from "@convex/_generated/dataModel";
import SectionQuestions from "./section-questions";

const TestAttemptPage = ({ testId }: { testId: Id<"test"> }) => {
  return (
    <div>
      <NavigationWarning />
      <SectionNavbar testId={testId} />
      <SectionQuestions className="my-10"/>
    </div>
  );
};

export default TestAttemptPage;
