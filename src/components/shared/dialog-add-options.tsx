import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

interface DialogAddOptionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questionId: Id<"question">;
  question?: {
    _id: Id<"question">;
    question: string;
    type: string;
  };
  onSuccess?: () => void;
}

export default function DialogAddOptions({
  open,
  onOpenChange,
  questionId,
  question,
  onSuccess,
}: DialogAddOptionsProps) {
  const { handleError } = useConvexErrorHandler();
  const user = useQuery(api.organizer.profile.getProfile);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedOptions, setGeneratedOptions] = useState<any[]>([]);
  const [step, setStep] = useState<"confirm" | "preview">("confirm");

  const addOptionsAction = useAction(
    api.organizer.aiQuestionActions.addOptionsToQuestion
  );
  const applyOptions = useMutation(
    api.organizer.aiQuestionActions.applyAddedOptions
  );

  const handleGenerate = async () => {
    if (!user || !user._id || !user.selectedOrganizationId) {
      toast.error("Please select an organization first");
      return;
    }

    try {
      setIsGenerating(true);

      const result = await addOptionsAction({
        questionId,
        userId: user._id,
        organizationId: user.selectedOrganizationId,
      });

      if (result.success && result.options) {
        setGeneratedOptions(JSON.parse(JSON.stringify(result.options))); // Deep copy
        setStep("preview");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApply = async () => {
    try {
      setIsGenerating(true);

      await applyOptions({
        questionId,
        options: generatedOptions,
      });

      toast.success("Question converted to multiple-choice successfully");

      onSuccess?.();
      handleClose();
    } catch (error) {
      handleError(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    setStep("confirm");
    setGeneratedOptions([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl flex flex-col max-h-[85vh]">
        {step === "confirm" && (
          <>
            <DialogHeader>
              <DialogTitle>Add Multiple-Choice Options</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <p className="text-sm text-muted-foreground">
                AI will generate 4 multiple-choice options for this text-field question.
                This will convert the question type to multiple-choice.
              </p>

              {question && (
                <div className="space-y-2">
                  <Label>Question Preview:</Label>
                  <div className="p-3 bg-muted rounded-md text-sm max-h-24 overflow-y-auto">
                    <div
                      className="custom-prose"
                      dangerouslySetInnerHTML={{ __html: question.question }}
                    />
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="border-t pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isGenerating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? "Generating..." : "Generate Options"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "preview" && (
          <>
            <DialogHeader>
              <DialogTitle>Review Generated Options</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <div className="space-y-3">
                {question && (
                  <div className="space-y-2">
                    <Label>Question:</Label>
                    <div
                      className="custom-prose p-3 bg-muted/50 rounded-md text-sm"
                      dangerouslySetInnerHTML={{
                        __html: question.question,
                      }}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Generated Options:</Label>
                  <div className="flex flex-col gap-1">
                    {generatedOptions.map((option: any, optIdx: number) => (
                      <div
                        key={option.id}
                        className={cn(
                          "flex flex-row gap-2",
                          option.isCorrect
                            ? "text-primary"
                            : "text-muted-foreground"
                        )}
                      >
                        <p
                          className={cn(
                            "text-muted-foreground",
                            option.isCorrect && "text-primary font-medium"
                          )}
                        >
                          {String.fromCharCode(65 + optIdx).toLowerCase()}.
                        </p>
                        <div
                          className="custom-prose line-clamp-2"
                          dangerouslySetInnerHTML={{
                            __html: option.text,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    <strong>Note:</strong> This will change the question type from "Text Field" to "Multiple Choice".
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="border-t pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isGenerating}
              >
                Cancel
              </Button>
              <Button onClick={handleApply} disabled={isGenerating}>
                {isGenerating ? "Applying..." : "Apply"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
