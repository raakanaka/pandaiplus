import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import SectionTestFinishedSingle from "./section-test-finished-single";
import SectionTestFinishedMulti from "./section-test-finished-multi";

const SectionTestFinished = ({
  isResultShowedImmediately,
  test,
}: {
  isResultShowedImmediately?: boolean;
  test: DataModel["test"]["document"];
}) => {
  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: test._id as Id<"test">,
  });

  if (testSections === undefined) {
    return <LoadingScreen />;
  }

  if (testSections === null || testSections.length === 0) {
    return null;
  }

  // Single section test
  if (testSections.length === 1) {
    return (
      <SectionTestFinishedSingle
        isResultShowedImmediately={isResultShowedImmediately}
        test={test}
      />
    );
  }

  // Multi-section test
  return (
    <SectionTestFinishedMulti
      isResultShowedImmediately={isResultShowedImmediately}
      test={test}
    />
  );
};

export default SectionTestFinished;
