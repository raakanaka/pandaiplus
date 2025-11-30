;
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useNavigate } from "@tanstack/react-router";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

type DialogCreateTestProps = {
  buttonSize?: "default" | "sm" | "lg" | "icon";
  buttonClassName?: string;
};

const DialogCreateTest = ({ buttonSize = "default", buttonClassName }: DialogCreateTestProps = {}) => {
  const { handleError } = useConvexErrorHandler();
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const navigate = useNavigate();

  const createTest = useMutation(api.organizer.test.createTest);

  const onCreateNewTest = async () => {
    try {
      setIsPending(true);
      const test = await createTest({});
      if (!test) {
        toast.error("Failed to create test");
        return;
      }
      setIsPending(false);
      navigate({
        to: "/app/tests/$testId/questions",
        params: { testId: test },
      });
    } catch (error) {
      handleError(error);
    }
  };

  const onBack = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={"default"} size={buttonSize} className={buttonClassName || "w-full sm:w-max"}>
           Create Test
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Test</DialogTitle>
          <DialogDescription>
            Create a new test to start adding questions
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant={"secondary"} onClick={onBack}>
            Back
          </Button>
          <Button
            variant={"default"}
            onClick={onCreateNewTest}
            disabled={isPending}
          >
            {isPending ? <CircleNotchIcon size={16} className="animate-spin" /> : null}
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DialogCreateTest;
