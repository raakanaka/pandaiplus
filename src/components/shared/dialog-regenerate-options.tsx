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

interface DialogRegenerateOptionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questionIds: Id<"question">[];
  questions?: Array<{
    _id: Id<"question">;
    question: string;
    type: string;
    options?: Array<{ id: string; text: string; isCorrect: boolean }>;
  }>;
  onSuccess?: () => void;
}

export default function DialogRegenerateOptions({
  open,
  onOpenChange,
  questionIds,
  questions,
  onSuccess,
}: DialogRegenerateOptionsProps) {
  const { handleError } = useConvexErrorHandler();
  const user = useQuery(api.organizer.profile.getProfile);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regeneratedOptions, setRegeneratedOptions] = useState<any[]>([]);
  const [step, setStep] = useState<"confirm" | "preview">("confirm");

  const regenerateAction = useAction(
    api.organizer.aiQuestionActions.regenerateOptions
  );
  const applyRegenerated = useMutation(
    api.organizer.aiQuestionActions.applyRegeneratedOptions
  );

  const handleRegenerate = async () => {
    if (!user || !user._id || !user.selectedOrganizationId) {
      toast.error("Please select an organization first");
      return;
    }

    try {
      setIsRegenerating(true);

      const result = await regenerateAction({
        questionIds,
        userId: user._id,
        organizationId: user.selectedOrganizationId,
      });

      if (result.success && result.regenerated) {
        setRegeneratedOptions(JSON.parse(JSON.stringify(result.regenerated))); // Deep copy
        setStep("preview");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleApply = async () => {
    try {
      setIsRegenerating(true);

      await applyRegenerated({
        regenerated: regeneratedOptions,
      });

      toast.success(
        questionIds.length === 1
          ? "Options regenerated successfully"
          : `Options regenerated for ${questionIds.length} questions`
      );

      onSuccess?.();
      handleClose();
    } catch (error) {
      handleError(error);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleClose = () => {
    setStep("confirm");
    setRegeneratedOptions([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl flex flex-col max-h-[85vh]">
        {step === "confirm" && (
          <>
            <DialogHeader>
              <DialogTitle>
                Regenerate Options for{" "}
                {questionIds.length === 1
                  ? "Question"
                  : `${questionIds.length} Questions`}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <p className="text-sm text-muted-foreground">
                AI will generate new answer options while maintaining the
                correct answer concept. This helps create fresh variations of
                your questions.
              </p>

              {questions && questions.length > 0 && questions.length <= 3 && (
                <div className="space-y-2">
                  <Label>
                    Question{questions.length > 1 ? "s" : ""} Preview:
                  </Label>
                  <div className="space-y-2">
                    {questions.map((q, idx) => (
                      <div
                        key={q._id}
                        className="p-3 bg-muted rounded-md text-sm max-h-24 overflow-y-auto"
                      >
                        <div className="mb-1">
                          {questions.length > 1 && (
                            <span className="font-medium">{idx + 1}. </span>
                          )}
                          <div
                            className="custom-prose inline"
                            dangerouslySetInnerHTML={{ __html: q.question }}
                          />
                        </div>
                        {q.options && q.options.length > 0 && (
                          <div className="mt-1 text-xs text-muted-foreground">
                            {q.options.length} current options
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="border-t pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isRegenerating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRegenerate}
                disabled={isRegenerating}
              >
                {isRegenerating ? "Regenerating..." : "Regenerate"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "preview" && (
          <>
            <DialogHeader>
              <DialogTitle>Review Regenerated Options</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <div className="space-y-6">
                {regeneratedOptions.map((regenerated, idx) => {
                  const originalQuestion = questions?.find(
                    (q) => q._id === regenerated.id
                  );

                  return (
                    <div
                      key={regenerated.id}
                      className={cn(
                        "space-y-3",
                        regeneratedOptions.length > 1 && "border rounded-lg p-3"
                      )}
                    >
                      {regeneratedOptions.length > 1 && (
                        <div className="text-xs font-medium text-muted-foreground">
                          Question {idx + 1} of {regeneratedOptions.length}
                        </div>
                      )}

                      {originalQuestion && (
                        <div className="space-y-2">
                          <Label>Question:</Label>
                          <div
                            className="custom-prose p-3 bg-muted/50 rounded-md text-sm"
                            dangerouslySetInnerHTML={{
                              __html: originalQuestion.question,
                            }}
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label>New Options:</Label>
                        <div className="flex flex-col gap-1">
                          {regenerated.options.map(
                            (option: any, optIdx: number) => (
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
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <DialogFooter className="border-t pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isRegenerating}
              >
                Cancel
              </Button>
              <Button onClick={handleApply} disabled={isRegenerating}>
                {isRegenerating ? "Applying..." : "Apply"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
