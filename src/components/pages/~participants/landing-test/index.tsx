import { useParams } from "@tanstack/react-router";
import SectionNavbar from "./section-navbar";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import SectionSingleSection from "./section-single-section";
import SectionMultiSection from "./section-multi-section";
import TimeAndDate from "../time-and-date";

const LandingTest = ({ testId }: { testId: Id<"test"> }) => {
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
    return null
  }

  return (
    <div className="min-h-dvh">
      <SectionNavbar testId={testId} />
      {testSections.length === 1 ? <SectionSingleSection test={test} /> : null}
      {testSections.length > 1 ? <SectionMultiSection test={test} /> : null}
      <div className="flex justify-center py-4">
        <TimeAndDate />
      </div>
    </div>
  );
};

export default LandingTest;
