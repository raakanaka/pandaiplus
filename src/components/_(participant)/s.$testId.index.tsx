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
import { useState, useEffect } from "react";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { TestStateScreen } from "./-components/test-state-screen";

export const Route = createFileRoute("/_(participant)/s/$testId/")({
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
      <div className="pb-24 pt-20 px-6 sm:px-8 container max-w-3xl">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold mb-5 sm:mb-6 tracking-tight">
          {test.title || "Untitled Test"}
        </h1>

        <QuickInfo test={test} />
        <TestSections test={test} />

        {test.description?.replace("<p></p>", "").length ? (
          <div>
            <h1 className="mt-8 sm:mt-12 font-semibold text-lg sm:text-xl mb-3 sm:mb-4">Description</h1>
            <div
              className="custom-prose text-sm sm:text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: test.description || "" }}
            />
          </div>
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
        <form onSubmit={handleSubmit} className="w-full space-y-5 max-w-sm mx-auto">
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
              className={`h-11 sm:h-12 text-base ${error ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
            />
            {error && (
              <p className="text-sm text-destructive text-left">
                {error}
              </p>
            )}
          </div>
          <Button
            type="submit"
            disabled={!password || isVerifying}
            className="w-full h-11 sm:h-12 text-base"
          >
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
    return <TestNotStartedScreen test={test} />;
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

// Test Not Started Screen with Countdown
const TestNotStartedScreen = ({ test }: { test: DataModel["test"]["document"] }) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const { data: testSections } = useSuspenseQuery(
    convexQuery(api.participant.testSection.getByTestId, {
      testId: test._id,
    })
  );

  useEffect(() => {
    if (!test.scheduledStartAt) return;

    const updateCountdown = () => {
      const now = Date.now();
      const diff = test.scheduledStartAt! - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        // Refresh the page when countdown reaches zero
        window.location.reload();
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [test.scheduledStartAt]);

  const totalQuestions = testSections?.reduce((acc, curr) => acc + curr.numOfQuestions, 0) || 0;
  const totalSections = testSections?.length || 0;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-6 sm:p-8">
      <div className="w-full max-w-2xl text-center space-y-10">
        {/* Icon */}
        <div className="flex justify-center">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center shadow-sm">
            <ClockIcon className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" weight="duotone" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Test Starts Soon
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md mx-auto">
            {test.title || "Untitled Test"}
          </p>
        </div>

        {/* Countdown */}
        {timeLeft && (
          <div>
            <div className="flex justify-center gap-3 sm:gap-4">
              {timeLeft.days > 0 && (
                <div className="flex flex-col items-center min-w-[70px] sm:min-w-[80px]">
                  <div className="text-4xl sm:text-5xl font-bold tabular-nums">
                    {timeLeft.days}
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {timeLeft.days === 1 ? "day" : "days"}
                  </div>
                </div>
              )}
              <div className="flex flex-col items-center min-w-[70px] sm:min-w-[80px]">
                <div className="text-4xl sm:text-5xl font-bold tabular-nums">
                  {String(timeLeft.hours).padStart(2, "0")}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">hours</div>
              </div>
              <div className="flex flex-col items-center min-w-[70px] sm:min-w-[80px]">
                <div className="text-4xl sm:text-5xl font-bold tabular-nums">
                  {String(timeLeft.minutes).padStart(2, "0")}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">minutes</div>
              </div>
              <div className="flex flex-col items-center min-w-[70px] sm:min-w-[80px]">
                <div className="text-4xl sm:text-5xl font-bold tabular-nums">
                  {String(timeLeft.seconds).padStart(2, "0")}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">seconds</div>
              </div>
            </div>
          </div>
        )}

        {/* Test Info */}
        <div className="pt-4">
          <div className="flex justify-center gap-3 flex-wrap">
            {totalSections > 1 && (
              <Badge variant="secondary" className="text-xs sm:text-sm px-3 py-1.5 gap-1.5">
                <FileMagnifyingGlassIcon className="h-3.5 w-3.5 text-muted-foreground" weight="duotone" />
                {totalSections} Sections
              </Badge>
            )}
            <Badge variant="secondary" className="text-xs sm:text-sm px-3 py-1.5 gap-1.5">
              <FileTextIcon className="h-3.5 w-3.5 text-muted-foreground" weight="duotone" />
              {totalQuestions} Questions
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-6">
            Starts at{" "}
            <span className="font-medium">
              {new Date(test.scheduledStartAt!).toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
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
    <div className="flex flex-row flex-wrap gap-2.5 sm:gap-3">
      {test.finishedAt ? (
        <Badge className="text-xs sm:text-sm px-3 py-1.5 gap-1.5">
          <CheckCircleIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" weight="duotone" />
          Test Finished
        </Badge>
      ) : null}
      {testSections && testSections?.length > 1 ? (
        <Badge variant={"secondary"} className="text-xs sm:text-sm px-3 py-1.5 gap-1.5">
          <FileMagnifyingGlassIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" weight="duotone" />
          <span>{testSections.length} Sections</span>
        </Badge>
      ) : null}
      <Badge variant={"secondary"} className="text-xs sm:text-sm px-3 py-1.5 gap-1.5">
        <FileTextIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" weight="duotone" />
        <span>
          {testSections?.reduce((acc, curr) => acc + curr.numOfQuestions, 0)}{" "}
          Questions
        </span>
      </Badge>
      {durationMinutes && durationMinutes > 0 ? (
        <Badge variant={"secondary"} className="text-xs sm:text-sm px-3 py-1.5 gap-1.5" title={durationLabel}>
          <ClockIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" weight="duotone" />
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
      <div className="mt-10 sm:mt-12">
        <h1 className="font-semibold text-lg">Sections</h1>
        <p className="text-sm text-muted-foreground mt-2">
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
        {isFinished && testAttempts ? (
          <div className="flex flex-col gap-3 sm:gap-4 mt-6 sm:mt-8">
            <Badge variant="success" className="text-sm px-3 py-2 gap-2 w-fit">
              <CheckIcon className="h-4 w-4" weight="bold" />
              Test Completed
            </Badge>
            <Button
              variant="default"
              size="lg"
              className="w-full sm:w-auto sm:min-w-[200px] h-11 sm:h-12 text-base font-medium select-none touch-manipulation"
              onClick={() => navigate({
                to: "/s/$testId/results",
                params: { testId: test._id }
              })}
            >
              <ChartBarIcon className="mr-2 h-4 w-4 sm:h-5 sm:w-5" weight="duotone" />
              View Results
            </Button>
          </div>
        ) : (
          <div className="mt-6 sm:mt-8">
            <Button
              disabled={testAttempts === undefined || !!startTestSectionId}
              variant={"default"}
              size="lg"
              className="w-full sm:w-auto sm:min-w-[200px] h-11 sm:h-12 text-base font-medium select-none touch-manipulation shadow-sm"
              onClick={() => handleStartTestAttempt(testSections[0]._id)}
            >
              {startTestSectionId ? "Starting..." : null}
              {testAttempts === undefined ? "Loading..." : null}
              {!startTestSectionId && testAttempts && testAttempts.length > 0
                ? "Continue Test"
                : "Start Test"}
            </Button>
          </div>
        )}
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
      <h1 className="mt-8 sm:mt-10 font-semibold text-lg sm:text-xl mb-4 sm:mb-5">Sections</h1>
      <Card className="divide-y border-border/60 shadow-sm overflow-hidden">
        {testSections?.map((section) => {
          const attempt = testAttempts?.find(
            (attempt) => attempt.testSectionId === section._id
          );
          const attemptFinished = attempt?.finishedAt !== undefined;
          return (
            <div
              key={section._id}
              className="px-5 sm:px-7 py-5 sm:py-6 flex flex-col sm:flex-row gap-4 sm:gap-6 sm:items-center"
            >
              <div className="flex flex-col gap-3 flex-1">
                <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                  <div className="flex-shrink-0 h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm sm:text-base font-semibold text-primary">
                    {section.order}
                  </div>
                  <h2 className="font-medium text-base sm:text-lg flex-1">
                    {section.title || `Section ${section.order}`}
                  </h2>
                </div>
                <div className="flex gap-2 flex-wrap ml-11 sm:ml-13">
                  <Badge variant={"outline"} className="text-xs sm:text-sm w-fit px-2.5 py-1 gap-1.5 border-border/60">
                    <FileTextIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" weight="duotone" />
                    {section.numOfQuestions} Question{section.numOfQuestions <= 1 ? "" : "s"}
                  </Badge>
                  {section.duration && section.duration > 0 ? (
                    <Badge variant={"outline"} className="text-xs sm:text-sm w-fit px-2.5 py-1 gap-1.5 border-border/60">
                      <ClockIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" weight="duotone" />
                      {section.duration >= 60
                        ? `${Math.floor(section.duration / 60)}h ${section.duration % 60}m`
                        : `${section.duration}m`}
                    </Badge>
                  ) : null}
                </div>
              </div>
              <div className="flex sm:flex-shrink-0 ml-11 sm:ml-0">
                {attemptFinished ? (
                  <Badge variant="success" className="text-xs sm:text-sm w-fit px-3 py-2 gap-1.5">
                    <CheckIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" weight="bold" /> Finished
                  </Badge>
                ) : test.finishedAt ? (
                  <Badge variant="outline" className="text-xs sm:text-sm px-3 py-2">Test Ended</Badge>
                ) : (
                  <Button
                    disabled={
                      testAttempts === undefined ||
                      !!test.finishedAt ||
                      startTestSectionId === section._id
                    }
                    variant={"outline"}
                    size={"default"}
                    className="h-10 sm:h-11 px-5 sm:px-6 text-sm sm:text-base select-none touch-manipulation w-full sm:w-auto"
                    onClick={() => handleStartTestAttempt(section._id)}
                  >
                    {test.finishedAt ? <LockIcon className="h-4 w-4" weight="duotone" /> : null}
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
          size="lg"
          className="w-full sm:w-auto sm:min-w-[200px] mt-6 h-11 sm:h-12 text-base font-medium select-none touch-manipulation shadow-sm"
          onClick={() => navigate({
            to: "/s/$testId/results",
            params: { testId: test._id }
          })}
        >
          <ChartBarIcon className="mr-2 h-4 w-4 sm:h-5 sm:w-5" weight="duotone" />
          View Results
        </Button>
      )}
    </>
  );
};
