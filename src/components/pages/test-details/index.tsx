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
import { FileQuestion, Settings as SettingsIcon, Paintbrush, Shield, SlidersHorizontal, Activity, FileText, BarChart3, LockIcon } from "lucide-react";
const Questions = lazy(() => import("./questions"));
const Results = lazy(() => import("./results"));

export default function TestsDetails() {

  const { tab, testId, selectedSection } = useSearch({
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
        },
        replace: true,
      });
    }
  }, [testSections, navigate, testId, selectedSection, tab]);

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
  const isAccessDisabled = status === "draft" || status === "scheduled";

  if (dataTest === null) {
    return <NotFound />
  }

  return (
    <div className="w-full space-y-6">
      <Headers />

      <div className="flex flex-row gap-6">
        {/* Sidebar */}
        <aside className="flex flex-col gap-4 w-56 flex-shrink-0">
          {/* Build Section */}
          <div className="flex flex-col gap-1">
            <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
              Build
            </div>
            <Button
              variant={tab === "questions" ? "secondary" : "ghost"}
              className="justify-start"
              rounded={false}
              onClick={() => navigate({
                search: {
                  tab: "questions",
                  testId,
                  selectedSection,
                }
              })}
            >
              <FileQuestion className="size-4" />
              Questions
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
                }
              })}
            >
              <SettingsIcon className="size-4" />
              Settings
            </Button>
            <Button
              variant={tab === "design" ? "secondary" : "ghost"}
              className="justify-start"
              rounded={false}
              onClick={() => navigate({
                search: {
                  tab: "design",
                  testId,
                  selectedSection,
                }
              })}
            >
              <Paintbrush className="size-4" />
              Design
            </Button>
          </div>

          {/* Control Section */}
          <div className="flex flex-col gap-1">
            <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
              Control
            </div>
            <Button
              variant={tab === "access" ? "secondary" : "ghost"}
              className="justify-start"
              rounded={false}
              disabled={isAccessDisabled}
              onClick={() => !isAccessDisabled && navigate({
                search: {
                  tab: "access",
                  testId,
                  selectedSection,
                }
              })}
            >
              {isAccessDisabled && <LockIcon className="size-4" />}
              {!isAccessDisabled && <Shield className="size-4" />}
              Access & Security
            </Button>
            <Button
              variant={tab === "advanced" ? "secondary" : "ghost"}
              className="justify-start"
              rounded={false}
              onClick={() => navigate({
                search: {
                  tab: "advanced",
                  testId,
                  selectedSection,
                }
              })}
            >
              <SlidersHorizontal className="size-4" />
              Advanced rules
            </Button>
          </div>

          {/* Results Section */}
          <div className="flex flex-col gap-1">
            <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
              Results
            </div>
            <Button
              variant={tab === "monitor" ? "secondary" : "ghost"}
              className="justify-start"
              rounded={false}
              disabled={isResultsDisabled}
              onClick={() => !isResultsDisabled && navigate({
                search: {
                  tab: "monitor",
                  testId,
                  selectedSection,
                }
              })}
            >
              {isResultsDisabled && <LockIcon className="size-4" />}
              {!isResultsDisabled && <Activity className="size-4" />}
              Monitor live
            </Button>
            <Button
              variant={tab === "review" ? "secondary" : "ghost"}
              className="justify-start"
              rounded={false}
              disabled={isResultsDisabled}
              onClick={() => !isResultsDisabled && navigate({
                search: {
                  tab: "review",
                  testId,
                  selectedSection,
                }
              })}
            >
              {isResultsDisabled && <LockIcon className="size-4" />}
              {!isResultsDisabled && <FileText className="size-4" />}
              Review answers
            </Button>
            <Button
              variant={tab === "analytics" ? "secondary" : "ghost"}
              className="justify-start"
              rounded={false}
              disabled={isResultsDisabled}
              onClick={() => !isResultsDisabled && navigate({
                search: {
                  tab: "analytics",
                  testId,
                  selectedSection,
                }
              })}
            >
              {isResultsDisabled && <LockIcon className="size-4" />}
              {!isResultsDisabled && <BarChart3 className="size-4" />}
              Analytics
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 pb-20">
          {/* Build Section Pages */}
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
          {tab === "settings" && <Settings />}
          {tab === "design" && (
            <ContentPlaceholder
              title="Design"
              description="Logo, Welcome page, and Certificate customization coming soon"
            />
          )}

          {/* Control Section Pages */}
          {tab === "access" && <Share testId={testId as Id<"test">} />}
          {tab === "advanced" && (
            <ContentPlaceholder
              title="Advanced rules"
              description="Question randomization, Branching logic, and Custom grading rules coming soon"
            />
          )}

          {/* Results Section Pages */}
          {tab === "monitor" && (
            <Suspense fallback={<TestResultsSkeleton />}>
              <Results />
            </Suspense>
          )}
          {tab === "review" && (
            <ContentPlaceholder
              title="Review answers"
              description="Individual participant answer review coming soon"
            />
          )}
          {tab === "analytics" && (
            <ContentPlaceholder
              title="Analytics"
              description="Question difficulty analysis, Time tracking, and Export options coming soon"
            />
          )}
        </main>
      </div>
    </div>
  );
}
