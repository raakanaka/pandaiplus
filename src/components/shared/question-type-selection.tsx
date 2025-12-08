import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "../ui/button";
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
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";
import { cn } from "@/lib/utils";
import { questionTypes, type QuestionType } from "@/lib/question-type";

const QuestionTypeSelection = ({
  value,
  onValueChange,
  variant = "outline",
  className,
  readonly = false,
}: {
  value?: QuestionType | null;
  onValueChange?: (value: QuestionType) => void;
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
  readonly?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"select" | "confirm">("select");
  const [pendingType, setPendingType] = useState<QuestionType | null>(null);

  // Get the current selected question type or default to "multiple-choice"
  const selectedType =
    value && questionTypes[value]
      ? questionTypes[value]
      : questionTypes["multiple-choice"];
  const pendingTypeData = pendingType ? questionTypes[pendingType] : null;

  // Group configuration
  const groupConfig = {
    choice: { order: 1, label: "Choice" },
    input: { order: 2, label: "Input" },
    scaleStructure: { order: 3, label: "Scale & Structure" },
    advanced: { order: 4, label: "Advanced" },
  } as const;

  const groupedQuestionTypes = useMemo(() => {
    const grouped = Object.values(questionTypes).reduce(
      (acc, type) => {
        const group = type.group || "Other";
        if (!acc[group]) {
          acc[group] = [];
        }
        acc[group].push(type);
        return acc;
      },
      {} as Record<string, (typeof questionTypes)[keyof typeof questionTypes][]>
    );

    // Sort groups by defined order
    const sortedEntries = Object.entries(grouped).sort(([a], [b]) => {
      const orderA = groupConfig[a as keyof typeof groupConfig]?.order ?? 99;
      const orderB = groupConfig[b as keyof typeof groupConfig]?.order ?? 99;
      return orderA - orderB;
    });

    return Object.fromEntries(sortedEntries);
  }, []);

  // Ensure we have a valid icon component before trying to use it
  const SelectedIcon = selectedType?.icon || (() => null);

  const handleTypeSelect = (newType: QuestionType) => {
    if (newType !== value) {
      // Different type selected - show confirmation step
      setPendingType(newType);
      setStep("confirm");
    } else {
      // Same type - just close
      handleClose();
    }
  };

  const handleConfirm = () => {
    if (pendingType) {
      onValueChange?.(pendingType);
    }
    handleClose();
  };

  const handleBack = () => {
    setPendingType(null);
    setStep("select");
  };

  const handleClose = () => {
    setOpen(false);
    setPendingType(null);
    setStep("select");
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) handleClose();
        else setOpen(true);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          disabled={readonly}
          variant={variant}
          className={cn("cursor-default disabled:opacity-100", className)}
        >
          {SelectedIcon && <SelectedIcon size={16} className="mr-1" />}
          {selectedType?.label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {step === "select" ? (
            <motion.div
              key="select"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col overflow-hidden"
            >
              <AlertDialogHeader>
                <AlertDialogTitle>Change Question Type</AlertDialogTitle>
              </AlertDialogHeader>
              <div className="space-y-6 mt-2 overflow-y-auto flex-1 pr-2">
                {Object.entries(groupedQuestionTypes).map(([group, types]) => (
                  <div key={group}>
                    <Label>
                      {groupConfig[group as keyof typeof groupConfig]?.label ??
                        group}
                    </Label>
                    <div className="flex flex-wrap gap-3 w-full mt-2">
                      {types.map((type) => {
                        const TypeIcon = type.icon || (() => null);
                        return (
                          <Button
                            key={type.value}
                            variant={
                              value === type.value ? "default" : "outline"
                            }
                            className="justify-start"
                            disabled={type.isHidden}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTypeSelect(type.value as QuestionType);
                            }}
                          >
                            {type.isHidden ? (
                              <LockIcon className="size-3.5" />
                            ) : (
                              <TypeIcon size={16} />
                            )}
                            {type.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <AlertDialogFooter className="mt-6">
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </AlertDialogFooter>
            </motion.div>
          ) : (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.15 }}
            >
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Change to {pendingTypeData?.label}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Changing the question type will reset the answer options and
                  may clear uploaded media (images, audio). Your question text
                  will be preserved.
                  <br />
                  <br />
                  You can undo this change by clicking the "Reset" button.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-6">
                <Button variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <AlertDialogAction onClick={handleConfirm}>
                  Change Type
                </AlertDialogAction>
              </AlertDialogFooter>
            </motion.div>
          )}
        </AnimatePresence>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default QuestionTypeSelection;
