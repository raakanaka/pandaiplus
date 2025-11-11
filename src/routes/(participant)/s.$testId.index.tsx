import { createFileRoute, useNavigate } from "@tanstack/react-router";
import NavbarLobby from "./-components/navbar.lobby";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { FileMagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/FileMagnifyingGlass";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { KeyIcon } from "@phosphor-icons/react/dist/csr/Key";
import LoadingScreen from "@/components/shared/loading-screen";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { useState } from "react";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { TestStateScreen } from "./-components/test-state-screen";

export const Route = createFileRoute("/(participant)/s/$testId/")({
  component: RouteComponent,
  async loader(ctx) {
    const [, test] = await Promise.all([
      ctx.context.queryClient.ensureQueryData(
        convexQuery(api.participant.testSection.getByTestId, {
          testId: ctx.params.testId as Id<"test">,
        })
      ),
      ctx.context.queryClient.ensureQueryData(
        convexQuery(api.participant.test.getById, {
          id: ctx.params.testId as Id<"test">,
        })
      ),
    ]);

    return test;
  },
  head(ctx) {
    return {
      meta: [
        {
          title: ctx.loaderData?.title || "Untitled Test" + " - Evaly",
          description: ctx.loaderData?.description,
        },
      ],
    };
  },
});

function RouteComponent() {
  const user = useQuery(api.participant.profile.getProfile);
  const { testId } = Route.useParams();
  const { data: test } = useSuspenseQuery(
    convexQuery(api.participant.test.getById, {
      id: testId,
    })
  );

  const [passwordVerified, setPasswordVerified] = useState(false);

  if (test === undefined || user === undefined) {
    return <LoadingScreen />;
  }

  if (user === null) {
    return <LoadingScreen />;
  }

  // State 1: Test not found (404)
  if (test === null) {
    return (
      <>
        <NavbarLobby user={user} />
        <TestStateScreen
          icon={WarningCircleIcon}
          title="Test Not Found"
          description="The test you're looking for doesn't exist or has been removed."
        />
      </>
    );
  }

  // State 2: Password required (show before anything else for security)
  const requiresPassword = test.password && test.password.length > 0;
  if (requiresPassword && !passwordVerified) {
    return (
      <>
        <NavbarLobby user={user} />
        <PasswordRequiredState test={test} onPasswordVerified={() => setPasswordVerified(true)} />
      </>
    );
  }

  // State 3: CheckIcon test availability
  const now = Date.now();
  const isNotStarted = !!(test.scheduledStartAt && now < test.scheduledStartAt);
  const isEnded = !!(test.scheduledEndAt && now > test.scheduledEndAt);
  const isStopped = !!test.finishedAt;
  const isNotPublished = !test.isPublished;

  const testUnavailable = isNotStarted || isEnded || isStopped || isNotPublished;

  if (testUnavailable) {
    return (
      <>
        <NavbarLobby user={user} />
        <TestUnavailableState
          test={test}
          isNotStarted={isNotStarted}
          isEnded={isEnded}
          isStopped={isStopped}
          isNotPublished={isNotPublished}
        />
      </>
    );
  }

  // State 4: Normal lobby - test is available
  return (
    <>
      <NavbarLobby user={user} />
      <div className="pb-20 pt-16 sm:pt-20 px-4 sm:px-6 container max-w-2xl">
        <h1 className="text-lg sm:text-xl md:text-2xl font-semibold mb-3 sm:mb-4">
          {test.title || "Untitled Test"}
        </h1>

        <QuickInfo test={test} />
        <TestSections test={test} />
        {test.description?.replace("<p></p>", "").length ? (
          <>
            <h1 className="mt-6 sm:mt-8 font-semibold text-base sm:text-lg">Description</h1>
            <div
              className="mt-2 custom-prose text-sm sm:text-base"
              dangerouslySetInnerHTML={{ __html: test.description || "" }}
            />
          </>
        ) : null}
      </div>
    </>
  );
}

// Password Required State
const PasswordRequiredState = ({
  test,
  onPasswordVerified,
}: {
  test: DataModel["test"]["document"];
  onPasswordVerified: () => void;
}) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsVerifying(true);

    // Verify password matches
    if (password === test.password) {
      setIsVerifying(false);
      onPasswordVerified();
    } else {
      setIsVerifying(false);
      setError("Incorrect password. Please try again.");
    }
  };

  return (
    <TestStateScreen
      icon={KeyIcon}
      title="Password Required"
      description="This test is password protected. Please enter the password to continue."
      action={
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              disabled={isVerifying}
              autoFocus
              className={error ? "border-destructive" : ""}
            />
            {error && <p className="text-sm text-destructive text-left">{error}</p>}
          </div>
          <Button type="submit" disabled={!password || isVerifying} className="w-full">
            {isVerifying ? "Verifying..." : "Continue"}
          </Button>
        </form>
      }
    />
  );
};

// Test Unavailable State
const TestUnavailableState = ({
  test,
  isNotStarted,
  isEnded,
  isStopped,
  isNotPublished,
}: {
  test: DataModel["test"]["document"];
  isNotStarted: boolean;
  isEnded: boolean;
  isStopped: boolean;
  isNotPublished: boolean;
}) => {
  // Priority order: stopped > ended > not started > not published
  if (isStopped && !isEnded) {
    return (
      <TestStateScreen
        icon={CheckCircleIcon}
        title="Test Stopped"
        description="This test has been stopped by the organizer and is no longer accepting responses."
      />
    );
  }

  if (isEnded) {
    return (
      <TestStateScreen
        icon={CheckCircleIcon}
        title="Test Ended"
        description={
          <>
            This test ended at{" "}
            <span className="font-medium">
              {new Date(test.scheduledEndAt!).toLocaleString()}
            </span>{" "}
            and is no longer accepting responses.
          </>
        }
      />
    );
  }

  if (isNotStarted) {
    return (
      <TestStateScreen
        icon={ClockIcon}
        title="Test Not Started"
        description={
          <>
            This test is scheduled to start at{" "}
            <span className="font-medium">
              {new Date(test.scheduledStartAt!).toLocaleString()}
            </span>
            . Please come back at the scheduled time.
          </>
        }
      />
    );
  }

  if (isNotPublished) {
    return (
      <TestStateScreen
        icon={LockIcon}
        title="Test Not Published"
        description="This test is not published yet. Please check back later."
      />
    );
  }

  return null;
};

const QuickInfo = ({ test }: { test: DataModel["test"]["document"] }) => {
  const { data: testSections } = useSuspenseQuery(
    convexQuery(api.participant.testSection.getByTestId, {
      testId: test._id,
    })
  );

  // Calculate total duration from sections
  const totalSectionDuration = testSections?.reduce(
    (acc, section) => acc + (section.duration || 0),
    0
  );

  // Calculate test duration from schedule (if scheduled)
  const testDuration =
    test.scheduledStartAt && test.scheduledEndAt
      ? Math.floor((test.scheduledEndAt - test.scheduledStartAt) / (1000 * 60))
      : null;

  // Determine duration configuration type
  const sectionsWithDuration = testSections?.filter(s => s.duration && s.duration > 0).length || 0;
  const totalSections = testSections?.length || 0;
  const hasPartialDuration = sectionsWithDuration > 0 && sectionsWithDuration < totalSections;
  const hasAllSectionsDuration = sectionsWithDuration > 0 && sectionsWithDuration === totalSections;

  // Priority: Section durations take precedence over test schedule duration
  // This is because section durations are more specific than overall test schedule
  const durationMinutes = totalSectionDuration || testDuration;

  // Determine duration label and tooltip based on configuration
  let durationLabel = "";
  let showPartialIndicator = false;

  if (hasPartialDuration) {
    // Some sections timed, some not
    durationLabel = `${sectionsWithDuration}/${totalSections} sections timed`;
    showPartialIndicator = true;

    // If test is also scheduled, clarify in tooltip
    if (testDuration) {
      durationLabel += ` • Test ends at ${new Date(test.scheduledEndAt!).toLocaleTimeString()}`;
    }
  } else if (hasAllSectionsDuration) {
    // All sections have duration
    durationLabel = "Total duration";

    // If test is also scheduled, clarify
    if (testDuration) {
      durationLabel += " (sections) • Test scheduled";
    }
  } else if (testDuration) {
    // Only test schedule, no section durations
    durationLabel = "Test duration (scheduled)";
  }

  return (
    <div className="flex flex-row flex-wrap gap-2">
      {test.finishedAt ? (
        <Badge className="text-xs sm:text-sm">
          <CheckCircleIcon className="h-3 w-3 sm:h-4 sm:w-4" />
          Test Finished
        </Badge>
      ) : null}
      {testSections && testSections?.length > 1 ? (
        <Badge variant={"secondary"} className="text-xs sm:text-sm">
          <FileMagnifyingGlassIcon className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          <span>{testSections.length} Sections</span>
        </Badge>
      ) : null}
      <Badge variant={"secondary"} className="text-xs sm:text-sm">
        <FileTextIcon className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
        <span>
          {testSections?.reduce((acc, curr) => acc + curr.numOfQuestions, 0)}{" "}
          Questions
        </span>
      </Badge>
      {durationMinutes && durationMinutes > 0 ? (
        <Badge variant={"secondary"} className="text-xs sm:text-sm" title={durationLabel}>
          <ClockIcon className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          <span>
            {durationMinutes >= 60
              ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
              : `${durationMinutes}m`}
            {showPartialIndicator ? " (partial)" : ""}
          </span>
        </Badge>
      ) : null}
    </div>
  );
};

const TestSections = ({ test }: { test: DataModel["test"]["document"] }) => {
  const navigate = useNavigate();
  const [startTestSectionId, setStartTestSectionId] = useState<Id<"testSection">>();

  const { data: testSections } = useSuspenseQuery(
    convexQuery(api.participant.testSection.getByTestId, {
      testId: test._id,
    })
  );

  const testAttempts = useQuery(
    api.participant.testAttempt.getByTestIdAndParticipantId,
    {
      testId: test._id,
    }
  );

  const startTestAttempt = useMutation(api.participant.testAttempt.start);

  const handleStartTestAttempt = async (testSectionId: Id<"testSection">) => {
    setStartTestSectionId(testSectionId);
    try {
      const testAttempt = await startTestAttempt({
        testSectionId,
        password: test.password || undefined
      });
      navigate({
        to: "/s/$testId/$attemptId",
        params: {
          testId: test._id,
          attemptId: testAttempt._id,
        },
      });
    } catch (error) {
      const errorMessage = error instanceof ConvexError ? error.data.message || error.data : "Unknown error";
      toast.error(errorMessage);
    } finally {
      setStartTestSectionId(undefined);
    }
  };

  if (testSections?.length === 0) {
    return (
      <div className="mt-8">
        <h1 className="font-semibold">Sections</h1>
        <p className="text-sm text-muted-foreground">
          No sections found for this test.
        </p>
      </div>
    );
  }

  if (testSections?.length === 1) {
    const isFinished =
      testAttempts === undefined ||
      testAttempts?.find(
        (attempt) => attempt.testSectionId === testSections[0]._id
      )?.finishedAt !== undefined;

    return (
      <>
        <div className="flex flex-col gap-3 mt-4">
          <Button
            disabled={
              testAttempts === undefined || !!startTestSectionId || isFinished
            }
            variant={"default"}
            className="w-full sm:w-max px-4 py-2.5 sm:py-2 text-sm sm:text-base select-none touch-manipulation"
            onClick={() => handleStartTestAttempt(testSections[0]._id)}
          >
            {startTestSectionId ? "Starting..." : null}
            {testAttempts === undefined ? "Loading..." : null}
            {testAttempts && isFinished ? (
              <>
                <CheckIcon className="h-4 w-4" />
                Finished
              </>
            ) : null}
            {!isFinished && !startTestSectionId && !testAttempts
              ? "Start Test"
              : null}
            {testAttempts && !isFinished && !startTestSectionId
              ? "Continue Test"
              : null}
          </Button>

          {isFinished && testAttempts && (
            <Button
              variant="outline"
              className="w-full sm:w-max px-4 py-2.5 sm:py-2 text-sm sm:text-base select-none touch-manipulation"
              onClick={() => navigate({
                to: "/s/$testId/results",
                params: { testId: test._id }
              })}
            >
              <ChartBarIcon className="mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
              View Results
            </Button>
          )}
        </div>
      </>
    );
  }

  // CheckIcon if all sections are completed
  const allSectionsCompleted = testSections?.every((section) => {
    const attempt = testAttempts?.find(
      (attempt) => attempt.testSectionId === section._id
    );
    return attempt?.finishedAt !== undefined;
  });

  return (
    <>
      <h1 className="mt-6 sm:mt-8 font-semibold text-base sm:text-lg">Sections</h1>
      <Card className="mt-3 divide-y">
        {testSections?.map((section) => {
          const attempt = testAttempts?.find(
            (attempt) => attempt.testSectionId === section._id
          );
          const attemptFinished = attempt?.finishedAt !== undefined;
          return (
            <div
              key={section._id}
              className="px-4 sm:px-6 py-3 sm:py-4 hover:border-solid flex flex-col sm:flex-row gap-3 sm:gap-0 sm:items-center hover:bg-secondary transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1">
                <h1 className="font-medium text-sm sm:text-base">
                  {section.order}. {section.title || `Section ${section.order}`}
                </h1>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant={"outline"} className="text-xs w-fit">
                    {section.numOfQuestions} Question
                    {section.numOfQuestions <= 1 ? "" : "s"}
                  </Badge>
                  {section.duration && section.duration > 0 ? (
                    <Badge variant={"outline"} className="text-xs w-fit">
                      <ClockIcon className="h-3 w-3" />
                      {section.duration >= 60
                        ? `${Math.floor(section.duration / 60)}h ${section.duration % 60}m`
                        : `${section.duration}m`}
                    </Badge>
                  ) : null}
                </div>
              </div>
              <div className="flex">
                {attemptFinished ? (
                  <Badge variant="success" className="text-xs sm:text-sm w-fit">
                    <CheckIcon className="h-3 w-3 sm:h-4 sm:w-4" /> Finished
                  </Badge>
                ) : test.finishedAt ? (
                  <Badge variant="outline" className="text-xs sm:text-sm">Test Ended</Badge>
                ) : (
                  <Button
                    disabled={
                      testAttempts === undefined ||
                      !!test.finishedAt ||
                      startTestSectionId === section._id
                    }
                    variant={"outline"}
                    size={"sm"}
                    className="px-3 py-2 text-xs sm:text-sm select-none touch-manipulation w-full sm:w-auto"
                    onClick={() => handleStartTestAttempt(section._id)}
                  >
                    {test.finishedAt ? <LockIcon className="h-3.5 w-3.5" /> : null}
                    {startTestSectionId === section._id
                      ? "Starting..."
                      : attempt
                        ? "Continue"
                        : "Start"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </Card>

      {allSectionsCompleted && testAttempts && (
        <Button
          variant="default"
          className="w-full sm:w-max mt-4 px-4 py-2.5 sm:py-2 text-sm sm:text-base select-none touch-manipulation"
          onClick={() => navigate({
            to: "/s/$testId/results",
            params: { testId: test._id }
          })}
        >
          <ChartBarIcon className="mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
          View Results
        </Button>
      )}
    </>
  );
};
