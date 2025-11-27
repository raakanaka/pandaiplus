import type { DataModel, Id } from "@convex/_generated/dataModel";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { DialogHeader } from "../ui/dialog";
import { Button } from "../ui/button";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useState } from "react";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

export const DialogReopenTest = ({
  dataTest,
  onReopened,
}: {
  dataTest?: DataModel["test"]["document"];
  onReopened: (newTestId: Id<"test">) => void;
}) => {
  const { handleError } = useConvexErrorHandler();
  const [isLoading, setIsLoading] = useState(false);
  const duplicateTest = useMutation(api.organizer.test.duplicateTest);

  const handleDuplicate = async () => {
    if (dataTest === undefined) return;
    setIsLoading(true);
    try {
      const newTestId = await duplicateTest({ testId: dataTest._id });
      onReopened(newTestId);
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"secondary"}>
          <CopyIcon />
          Duplicate test
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>You are about to duplicate the test.</DialogTitle>
          <DialogDescription>
            This action will create a completely new test with the same
            questions and settings.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"}>Cancel</Button>
          </DialogClose>
          <Button
            variant={"default"}
            onClick={handleDuplicate}
            disabled={dataTest === undefined || isLoading}
          >
            {dataTest === undefined || isLoading ? (
              <CircleNotchIcon className="animate-spin" />
            ) : null}
            Duplicate test
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
