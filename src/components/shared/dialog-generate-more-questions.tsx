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
import { Checkbox } from "@/components/ui/checkbox";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

interface DialogGenerateMoreQuestionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questionLibraryId: Id<"questionLibrary">;
  onSuccess?: () => void;
}

export default function DialogGenerateMoreQuestions({
  open,
  onOpenChange,
  questionLibraryId,
  onSuccess,
}: DialogGenerateMoreQuestionsProps) {
  const { handleError } = useConvexErrorHandler();
  const user = useQuery(api.organizer.profile.getProfile);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<Set<number>>(new Set());
  const [step, setStep] = useState<"select-count" | "preview">("select-count");
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [includeOptions, setIncludeOptions] = useState<boolean>(true);

  const generateAction = useAction(
    api.organizer.aiQuestionActions.generateMoreQuestions
  );
  const addQuestions = useMutation(
    api.organizer.aiQuestionActions.addGeneratedQuestions
  );

  const handleGenerate = async () => {
    if (!user || !user._id || !user.selectedOrganizationId) {
      toast.error("Please select an organization first");
      return;
    }

    try {
      setIsGenerating(true);

      const result = await generateAction({
        questionLibraryId,
        count: questionCount,
        includeOptions,
        userId: user._id,
        organizationId: user.selectedOrganizationId,
      });

      if (result.success && result.questions) {
        const questions = JSON.parse(JSON.stringify(result.questions)); // Deep copy
        setGeneratedQuestions(questions);
        // Select all by default
        setSelectedQuestions(new Set(questions.map((_: any, idx: number) => idx)));
        setStep("preview");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApply = async () => {
    const selectedQuestionsArray = generatedQuestions.filter((_, idx) =>
      selectedQuestions.has(idx)
    );

    if (selectedQuestionsArray.length === 0) {
      toast.error("Please select at least one question");
      return;
    }

    try {
      setIsGenerating(true);

      await addQuestions({
        questionLibraryId,
        questions: selectedQuestionsArray,
      });

      toast.success(
        `Added ${selectedQuestionsArray.length} question${
          selectedQuestionsArray.length > 1 ? "s" : ""
        } to the library`
      );

      onSuccess?.();
      handleClose();
    } catch (error) {
      handleError(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    setStep("select-count");
    setGeneratedQuestions([]);
    setSelectedQuestions(new Set());
    setQuestionCount(5);
    setIncludeOptions(true);
    onOpenChange(false);
  };

  const toggleQuestion = (index: number) => {
    const newSelected = new Set(selectedQuestions);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedQuestions(newSelected);
  };

  const toggleAll = () => {
    if (selectedQuestions.size === generatedQuestions.length) {
      setSelectedQuestions(new Set());
    } else {
      setSelectedQuestions(new Set(generatedQuestions.map((_: any, idx: number) => idx)));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl flex flex-col max-h-[85vh]">
        {step === "select-count" && (
          <>
            <DialogHeader>
              <DialogTitle>Generate More Questions</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <p className="text-sm text-muted-foreground">
                AI will analyze your existing questions and generate new, similar
                questions that match the same topic, style, and difficulty level.
              </p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>How many questions would you like to generate?</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant={questionCount === 5 ? "default" : "outline"}
                      onClick={() => setQuestionCount(5)}
                      type="button"
                    >
                      5 Questions
                    </Button>
                    <Button
                      variant={questionCount === 10 ? "default" : "outline"}
                      onClick={() => setQuestionCount(10)}
                      type="button"
                    >
                      10 Questions
                    </Button>
                    <Button
                      variant={questionCount === 20 ? "default" : "outline"}
                      onClick={() => setQuestionCount(20)}
                      type="button"
                    >
                      20 Questions
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Checkbox
                    id="includeOptions"
                    checked={includeOptions}
                    onCheckedChange={(checked) => setIncludeOptions(checked === true)}
                  />
                  <div className="flex-1">
                    <Label
                      htmlFor="includeOptions"
                      className="text-sm font-medium cursor-pointer"
                    >
                      Include answer options
                    </Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Generate multiple-choice questions with answer options. Uncheck to generate text-field questions.
                    </p>
                  </div>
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
              <Button onClick={handleGenerate} disabled={isGenerating}>
                {isGenerating ? "Generating..." : "Generate Questions"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "preview" && (
          <>
            <DialogHeader>
              <DialogTitle>
                Review Generated Questions ({selectedQuestions.size} of{" "}
                {generatedQuestions.length} selected)
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <div className="flex items-center justify-between border-b pb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleAll}
                  type="button"
                >
                  {selectedQuestions.size === generatedQuestions.length
                    ? "Deselect All"
                    : "Select All"}
                </Button>
                <p className="text-sm text-muted-foreground">
                  Select questions to add to your library
                </p>
              </div>

              <div className="space-y-4">
                {generatedQuestions.map((question, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "border rounded-lg p-4 cursor-pointer transition-colors",
                      selectedQuestions.has(idx)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                    onClick={() => toggleQuestion(idx)}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedQuestions.has(idx)}
                        onCheckedChange={() => toggleQuestion(idx)}
                        className="mt-1"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">
                            Q{idx + 1}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-muted">
                            {question.type}
                          </span>
                        </div>
                        <div
                          className="custom-prose text-sm"
                          dangerouslySetInnerHTML={{ __html: question.question }}
                        />
                        {question.options && question.options.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {question.options.map((option: any, optIdx: number) => (
                              <div
                                key={option.id}
                                className={cn(
                                  "flex items-start gap-2 text-xs",
                                  option.isCorrect
                                    ? "text-primary font-medium"
                                    : "text-muted-foreground"
                                )}
                              >
                                <span>
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span>{option.text}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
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
              <Button
                onClick={handleApply}
                disabled={isGenerating || selectedQuestions.size === 0}
              >
                {isGenerating
                  ? "Adding..."
                  : `Add ${selectedQuestions.size} Question${
                      selectedQuestions.size > 1 ? "s" : ""
                    }`}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
