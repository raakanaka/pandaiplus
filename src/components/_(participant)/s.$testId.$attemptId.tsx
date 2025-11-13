import LoadingScreen from "@/components/shared/loading-screen";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import NavbarAttempt from "./-components/navbar.attempt";
import CardQuestion from "./-components/card.question";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { NotFound } from "@/components/pages/not-found";
import { TestStateScreen } from "./-components/test-state-screen";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_(participant)/s/$testId/$attemptId")({
  component: RouteComponent,
  pendingComponent: LoadingScreen,
});

function RouteComponent() {
  const { attemptId, testId } = Route.useParams();
  const navigate = useNavigate();
  const user = useQuery(api.participant.profile.getProfile);
  const finishTest = useMutation(api.participant.testAttempt.finish);
  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: attemptId as Id<"testAttempt">,
  });

  const handleTimeExpired = async () => {
    try {
      await finishTest({ id: attemptId as Id<"testAttempt"> });
      // Navigate back to test lobby
      navigate({
        to: "/s/$testId",
        params: { testId: testId },
      });
    } catch (error) {
      console.error("Failed to auto-submit test:", error);
    }
  };

  if (user === undefined || testAttempt === undefined) {
    return <LoadingScreen />;
  }

  if (user === null || testAttempt === null) {
    return notFound();
  }

  // Show completed state if test is finished
  if (testAttempt.finishedAt) {
    return (
      <TestStateScreen
        icon={CheckCircleIcon}
        title="Results Submitted!"
        description="Your results have been recorded successfully."
        action={
          <Button
            variant={"secondary"}
            onClick={() =>
              navigate({
                to: "/s/$testId",
                params: { testId },
              })
            }
          >
            Back to Test
          </Button>
        }
      />
    );
  }

  return (
    <div className="pb-10 min-h-screen">
      <NavbarAttempt user={user} onTimeExpired={handleTimeExpired} />
      <ListQuestions />
      <FinishTestButton />
    </div>
  );
}

const ListQuestions = () => {
  const { attemptId, testId } = Route.useParams();
  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: attemptId as Id<"testAttempt">,
  });

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, {
    testAttemptId: attemptId as Id<"testAttempt">,
  });

  if (testAttempt === undefined) {
    return <LoadingScreen />;
  }

  if (testAttempt === null) {
    return <NotFound />;
  }

  if (testAttempt.questions.length === 0) {
    return (
      <div className="container mt-8 sm:mt-12 px-4 sm:px-6 flex flex-col gap-12 max-w-[1000px] font-medium text-base sm:text-lg">
        No questions found
      </div>
    );
  }

  return (
    <div className="container mt-8 sm:mt-12 px-4 sm:px-6 flex flex-col gap-8 sm:gap-12 max-w-[1000px]">
      {testAttempt.questions.map((question) => {
        return (
          <CardQuestion
            key={question._id}
            question={question}
            attemptId={attemptId as Id<"testAttempt">}
            answers={answers?.find(
              (answer) => answer.questionId === question._id
            )}
            testId={testId as Id<"test">}
          />
        );
      })}
    </div>
  );
};

const FinishTestButton = () => {
  const { attemptId } = Route.useParams();
  const navigate = useNavigate();
  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: attemptId as Id<"testAttempt">,
  });

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, {
    testAttemptId: attemptId as Id<"testAttempt">,
  });

  const finishTest = useMutation(
    api.participant.testAttempt.finish
  ).withOptimisticUpdate((localStore) => {
    const existingTestAttempt = localStore.getQuery(
      api.participant.testAttempt.getById,
      {
        id: attemptId as Id<"testAttempt">,
      }
    );

    if (!existingTestAttempt) {
      return;
    }

    localStore.setQuery(
      api.participant.testAttempt.getById,
      {
        id: attemptId as Id<"testAttempt">,
      },
      {
        ...existingTestAttempt,
        finishedAt: Date.now(),
      }
    );
  });

  const totalQuestions = testAttempt?.questions.length;
  const answeredQuestions = answers?.length;
  const isFinished = testAttempt?.finishedAt !== undefined;

  return (
    <div className="container max-w-[1000px] mt-10 sm:mt-14 mx-4 sm:mx-auto border-dashed flex flex-col gap-3 border rounded-md bg-background shadow-xl shadow-black/5 p-4 sm:p-6">
      <p className="text-xs sm:text-sm text-muted-foreground">
        {totalQuestions === answeredQuestions
          ? "You have answered all the questions"
          : "You have answered " +
            answeredQuestions +
            " out of " +
            totalQuestions +
            " questions"}
      </p>
      {isFinished ? (
        <Button
          variant={"outline"}
          onClick={() =>
            navigate({
              to: "/s/$testId",
              params: { testId: testAttempt?.testId as string },
            })
          }
          className="w-full sm:w-max py-2.5 sm:py-2 text-sm sm:text-base touch-manipulation"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to test
        </Button>
      ) : (
        <Dialog>
          <DialogTrigger asChild>
            <Button
              className="w-full sm:w-max px-4 py-2.5 sm:py-2 text-sm sm:text-base touch-manipulation"
              variant={
                totalQuestions === answeredQuestions ? "default" : "outline"
              }
            >
              Submit
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[calc(100%-2rem)] sm:w-full max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg">
                Are you sure you want to submit the test?
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm">
                {totalQuestions === answeredQuestions
                  ? "You have answered all the questions"
                  : "You have answered " +
                    answeredQuestions +
                    " out of " +
                    totalQuestions +
                    " questions"}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <DialogClose asChild>
                <Button variant={"outline"} className="w-full sm:w-auto text-sm touch-manipulation">Cancel</Button>
              </DialogClose>
              <Button
                className="w-full sm:w-auto text-sm touch-manipulation"
                onClick={() =>
                  finishTest({ id: attemptId as Id<"testAttempt"> }).finally(
                    () => {
                      navigate({
                        to: "/s/$testId",
                        params: { testId: testAttempt?.testId as string },
                      });
                    }
                  )
                }
              >
                Yes, submit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
