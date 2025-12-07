import { useState } from "react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Label } from "../ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { cn } from "@/lib/utils";
import { questionTypes, type QuestionType } from "@/lib/question-type";

const QuestionTypeSelection = ({
  value,
  onValueChange,
  variant = "outline",
  className,
  readonly = false,
}: {
  value?: QuestionType | null
  onValueChange?: (value: QuestionType) => void;
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
  readonly?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingType, setPendingType] = useState<QuestionType | null>(null);

  // Get the current selected question type or default to "multiple-choice"
  const selectedType = value && questionTypes[value] ? questionTypes[value] : questionTypes["multiple-choice"];

  // Ensure we have a valid icon component before trying to use it
  const SelectedIcon = selectedType?.icon || (() => null);

  const handleTypeSelect = (newType: QuestionType) => {
    if (newType !== value) {
      // Different type selected - show confirmation
      setPendingType(newType);
      setShowConfirmDialog(true);
      setOpen(false);
    } else {
      // Same type - just close the popover
      setOpen(false);
    }
  };

  const handleConfirm = () => {
    if (pendingType) {
      onValueChange?.(pendingType);
    }
    setPendingType(null);
    setShowConfirmDialog(false);
  };

  const handleCancel = () => {
    setPendingType(null);
    setShowConfirmDialog(false);
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button disabled={readonly} variant={variant} className={cn("cursor-default disabled:opacity-100", className)}>
            {SelectedIcon && <SelectedIcon size={16} className="mr-1" />}
            {selectedType?.label}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[240px] p-2">
          <Label className="px-2 mb-2 block">Question Type</Label>
            <div className="flex flex-col gap-1">
              {Object.values(questionTypes).map((type) => {
                // Ensure each type has an icon or use a fallback
                const TypeIcon = type.icon || (() => null);
                if (type.isHidden) return null;

                return (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTypeSelect(type.value as QuestionType);
                    }}
                    size={"sm"}
                    key={type.value}
                    className="w-full justify-start gap-2"
                    variant={value === type.value ? "default" : "ghost"}
                  >
                    {TypeIcon && <TypeIcon size={16} />}
                    {type.label}
                  </Button>
                );
              })}
            </div>
        </PopoverContent>
      </Popover>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change Question Type?</AlertDialogTitle>
            <AlertDialogDescription>
              Changing the question type will reset the answer options and may
              clear uploaded media (images, audio). Your question text will be
              preserved.
              <br />
              <br />
              You can undo this change by clicking the "Reset" button.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>
              Change Type
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};


export default QuestionTypeSelection;
