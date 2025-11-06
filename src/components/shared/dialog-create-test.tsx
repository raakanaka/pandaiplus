;
import { ArrowRight, Loader2, PlusCircle } from "lucide-react";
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

type DialogCreateTestProps = {
  buttonSize?: "default" | "sm" | "lg" | "icon";
  buttonClassName?: string;
};

const DialogCreateTest = ({ buttonSize = "default", buttonClassName }: DialogCreateTestProps = {}) => {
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
      toast.error(
        error instanceof Error ? error.message : "Failed to create test"
      );
    }
  };

  const onBack = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={"default"} size={buttonSize} className={buttonClassName || "w-full sm:w-max"}>
          <PlusCircle /> Create Test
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
            {isPending ? <Loader2 size={16} className="animate-spin" /> : null}
            Continue
            {!isPending ? <ArrowRight size={16} /> : null}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DialogCreateTest;
