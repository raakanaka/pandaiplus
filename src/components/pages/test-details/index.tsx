import Headers from "./headers";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { lazy, Suspense, useEffect, useMemo } from "react";
import { QuestionEditorSkeleton, TestResultsSkeleton } from "@/components/ui/skeleton-loaders";
import { ContentPlaceholder } from "@/components/ui/loading-states";
import Settings from "./settings";
import Share from "./share";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { NotFound } from "../not-found";
import { Button } from "@/components/ui/button";
import { FileQuestion, Settings as SettingsIcon, Share2, BarChart3, LockIcon } from "lucide-react";
const Questions = lazy(() => import("./questions"));
const Results = lazy(() => import("./results"));

export default function TestsDetails() {

  const { tab, testId, selectedSection, resultsTab } = useSearch({
    from: "/(organizer)/app/tests/details",
  });

  const dataTest = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const navigate = useNavigate({ from: "/app/tests/details" });
  const testSections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  useEffect(() => {
    if (testSections?.length && !selectedSection && tab === "questions") {
      navigate({
        search: {
          tab: "questions",
          testId,
          selectedSection: testSections[0]._id,
          resultsTab
        },
        replace: true,
      });
    }
  }, [testSections, navigate, testId, selectedSection, tab, resultsTab]);

  const status = useMemo(() => {
    if (!dataTest) return "draft";

    const now = Date.now();
    const scheduledStart = dataTest.scheduledStartAt;
    const scheduledEnd = dataTest.scheduledEndAt;
    const finished = dataTest.finishedAt;

    // Test is finished
    if (finished || (scheduledEnd && now > scheduledEnd)) return "finished";

    // Test is published and active
    if (dataTest.isPublished && !finished) return "active";

    // Test is scheduled but not started yet
    if (scheduledStart && now < scheduledStart) return "scheduled";

    return "draft";
  }, [dataTest]);

  const isResultsDisabled = status === "draft" || status === "scheduled";
  const isShareDisabled = status === "draft" || status === "scheduled";

  if (dataTest === null) {
    return <NotFound />
  }

  return (
    <div className="w-full space-y-6">
      <Headers />

      <div className="flex flex-row gap-6">
        {/* Sidebar */}
        <aside className="flex flex-col gap-1 w-56 flex-shrink-0">
          <Button
            variant={tab === "questions" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            onClick={() => navigate({
              search: {
                tab: "questions",
                testId,
                selectedSection,
                resultsTab
              }
            })}
          >
            <FileQuestion className="size-4" />
            Questions
          </Button>
          <Button
            variant={tab === "results" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            disabled={isResultsDisabled}
            onClick={() => !isResultsDisabled && navigate({
              search: {
                tab: "results",
                testId,
                selectedSection,
                resultsTab
              }
            })}
          >
            {isResultsDisabled && <LockIcon className="size-4" />}
            {!isResultsDisabled && <BarChart3 className="size-4" />}
            Results
          </Button>
          <Button
            variant={tab === "share" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            disabled={isShareDisabled}
            onClick={() => !isShareDisabled && navigate({
              search: {
                tab: "share",
                testId,
                selectedSection,
                resultsTab
              }
            })}
          >
            {isShareDisabled && <LockIcon className="size-4" />}
            {!isShareDisabled && <Share2 className="size-4" />}
            Share
          </Button>
          <Button
            variant={tab === "settings" ? "secondary" : "ghost"}
            className="justify-start"
            rounded={false}
            onClick={() => navigate({
              search: {
                tab: "settings",
                testId,
                selectedSection,
                resultsTab
              }
            })}
          >
            <SettingsIcon className="size-4" />
            Settings
          </Button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 pb-20">
          {tab === "questions" && (
            selectedSection ? (
              <Suspense fallback={<QuestionEditorSkeleton />}>
                <Questions
                  selectedSectionId={selectedSection as Id<"testSection">}
                  testId={testId as Id<"test">}
                />
              </Suspense>
            ) : (
              <ContentPlaceholder
                title="Loading section..."
                description="Please wait while we load the questions"
              />
            )
          )}
          {tab === "results" && (
            <Suspense fallback={<TestResultsSkeleton />}>
              <Results />
            </Suspense>
          )}
          {tab === "settings" && <Settings />}
          {tab === "share" && <Share testId={testId as Id<"test">} />}
        </main>
      </div>
    </div>
  );
}
