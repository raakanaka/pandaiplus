import { Button } from "@/components/ui/button";

const SectionTestFinished = ({isResultShowedImmediately}: {isResultShowedImmediately?: boolean}) => {
  return (
    <div className="h-dvh flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-medium">Test Finished</h1>
        {isResultShowedImmediately ? (
          <p className="text-muted-foreground mt-2">
            Thank you for participating in the test. Your results have been
            recorded successfully.
          </p>
        ) : (
          <p className="text-muted-foreground mt-2">
            Thank you for participating in the test. Your results will be
            recorded successfully. Please wait for the instructor to review your
            answers.
          </p>
        )}

        {isResultShowedImmediately ? (
          <Button variant="default" className="mt-4">
            View Results
          </Button>
        ) : null}
      </div>
    </div>
  );
};

export default SectionTestFinished;
