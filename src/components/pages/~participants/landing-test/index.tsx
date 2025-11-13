import { useParams } from "@tanstack/react-router";
import SectionNavbar from "./section-navbar";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import { NotFound } from "../../not-found";
import SectionSingleSection from "./section-single-section";
import SectionMultiSection from "./section-multi-section";
import SectionFinished from "./section-finished";

const LandingTest = ({testId}: {testId: Id<"test">}) => {

  const test = useQuery(api.participant.test.getById, {
    id: testId as Id<"test">,
  });

  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  if (test === undefined || testSections === undefined) {
    return <LoadingScreen />;
  }

  if (test === null) {
    return <NotFound />;
  }

  if (test.finishedAt && test.finishedAt < Date.now()) {
    return <SectionFinished />
  }

  if (!test.isPublished){
    return <NotFound />
  }

  return (
    <div>
      <SectionNavbar />
      {testSections.length === 1 ? <SectionSingleSection testId={testId} /> : null}
      {testSections.length > 1 ? <SectionMultiSection testId={testId} /> : null}
    </div>
  );
};

export default LandingTest;
