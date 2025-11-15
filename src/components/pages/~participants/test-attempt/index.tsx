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
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import SectionTestFinished from "../landing-test/section-test-finished";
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

  if (testAttempt === undefined) {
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
