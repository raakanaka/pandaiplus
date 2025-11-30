import SectionNavbar from "./section-navbar";
import { NavigationWarning } from "./navigation-warning";
import type { Id } from "@convex/_generated/dataModel";
import SectionQuestions from "./section-questions";
import TimeAndDate from "../time-and-date";
import {
  Item,
  ItemDescription,
  ItemTitle,
  ItemContent,
  ItemMedia,
  ItemActions,
} from "@/components/ui/item";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LoadingScreen from "@/components/shared/loading-screen";
import { NotFound } from "../../not-found";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { PauseCircleIcon } from "@phosphor-icons/react/dist/csr/PauseCircle";
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import SectionFinished from "./section-finished";

const TestAttemptPage = ({
  testId,
  testAttemptId,
}: {
  testId: Id<"test">;
  testAttemptId: Id<"testAttempt">;
}) => {
  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: testAttemptId,
  });

  const test = useQuery(api.participant.test.getById, {
    id: testId,
  });

  if (testAttempt === undefined || test === undefined) {
    return <LoadingScreen message="Loading test attempt..." />;
  }

  if (testAttempt === null) {
    return <NotFound />;
  }

  if (testAttempt.finishedAt){
    return <SectionFinished testId={testId} />;
  }

  return (
    <div className="select-none">
      <NavigationWarning />

      {/* Pause Overlay */}
      {test?.pausedAt && <PauseOverlay />}

      <SectionNavbar testId={testId} testAttemptId={testAttemptId} />
      <SectionQuestions
        className="my-20 min-h-[calc(100vh-23rem)]"
        testAttemptId={testAttemptId}
      />
      <div className="flex flex-col items-center justify-center py-4 gap-3">
        <FinishEarly testAttemptId={testAttemptId} />
        <TimeAndDate />
      </div>
    </div>
  );
};

const PauseOverlay = () => {
  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center">
      <div className="text-center space-y-4 max-w-md px-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center">
          <PauseCircleIcon className="w-8 h-8 text-amber-500" weight="fill" />
        </div>
        <h2 className="text-xl font-semibold">Test Paused</h2>
        <p className="text-muted-foreground text-sm">
          The test has been temporarily paused by the organizer. Please wait while they resume the test. Your progress has been saved.
        </p>
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span>Waiting for organizer to resume...</span>
        </div>
      </div>
    </div>
  );
};

const FinishEarly = ({ testAttemptId }: { testAttemptId: Id<"testAttempt"> }) => {
  const { mutateAsync: finish, isPending: isFinishing } = useMutation({
    mutationFn: useConvexMutation(api.participant.testAttempt.finish),
  });
  return (
    <Item variant="outline" className="max-w-screen-lg w-full">
      <ItemMedia variant="icon">
        <LightningIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Finish Early</ItemTitle>
        <ItemDescription>You can finish the test early.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="secondary">Finish Now</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Are you sure you want to finish?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This will submit your test and you won't be able to make any
                changes after this action.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  await finish({id: testAttemptId});
                }}
                disabled={isFinishing}
              >
                {isFinishing ? "Finishing..." : "Finish Test"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </ItemActions>
    </Item>
  );
};

export default TestAttemptPage;
