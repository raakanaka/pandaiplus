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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "../ui/scroll-area";

interface DialogTranslateQuestionProps {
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

// Top 30 most spoken languages in the world, sorted alphabetically
const LANGUAGES = [
  { value: "ar", label: "Arabic" },
  { value: "bn", label: "Bengali" },
  { value: "zh", label: "Chinese (Mandarin)" },
  { value: "nl", label: "Dutch" },
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "el", label: "Greek" },
  { value: "gu", label: "Gujarati" },
  { value: "he", label: "Hebrew" },
  { value: "hi", label: "Hindi" },
  { value: "id", label: "Indonesian" },
  { value: "it", label: "Italian" },
  { value: "ja", label: "Japanese" },
  { value: "jv", label: "Javanese" },
  { value: "kn", label: "Kannada" },
  { value: "ko", label: "Korean" },
  { value: "ml", label: "Malayalam" },
  { value: "mr", label: "Marathi" },
  { value: "pa", label: "Punjabi" },
  { value: "pt", label: "Portuguese" },
  { value: "ro", label: "Romanian" },
  { value: "ru", label: "Russian" },
  { value: "es", label: "Spanish" },
  { value: "sw", label: "Swahili" },
  { value: "ta", label: "Tamil" },
  { value: "te", label: "Telugu" },
  { value: "th", label: "Thai" },
  { value: "tr", label: "Turkish" },
  { value: "uk", label: "Ukrainian" },
  { value: "ur", label: "Urdu" },
  { value: "vi", label: "Vietnamese" },
];

export default function DialogTranslateQuestion({
  open,
  onOpenChange,
  questionIds,
  questions,
  onSuccess,
}: DialogTranslateQuestionProps) {
  const { handleError } = useConvexErrorHandler();
  const user = useQuery(api.organizer.profile.getProfile);
  const [step, setStep] = useState<"select" | "preview">("select");
  const [targetLanguage, setTargetLanguage] = useState<string>("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [editedTranslations, setEditedTranslations] = useState<any[]>([]);
  const [languagePopoverOpen, setLanguagePopoverOpen] = useState(false);

  const translateAction = useAction(
    api.organizer.aiQuestionActions.translateQuestions
  );
  const applyTranslations = useMutation(
    api.organizer.aiQuestionActions.applyTranslations
  );

  const handleTranslate = async () => {
    if (!targetLanguage || targetLanguage.trim() === "") {
      toast.error("Please select a target language");
      return;
    }

    const selectedLanguage = LANGUAGES.find(
      (lang) => lang.value === targetLanguage
    );
    const languageName = selectedLanguage?.label || targetLanguage;

    if (!user || !user._id || !user.selectedOrganizationId) {
      toast.error("Please select an organization first");
      return;
    }

    try {
      setIsTranslating(true);

      const result = await translateAction({
        questionIds,
        targetLanguage: languageName,
        userId: user._id,
        organizationId: user.selectedOrganizationId,
      });

      if (result.success && result.translations) {
        setEditedTranslations(JSON.parse(JSON.stringify(result.translations))); // Deep copy
        setStep("preview");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleApply = async () => {
    try {
      setIsTranslating(true);

      // Strip extra fields (like 'type') that the validator doesn't accept
      const cleanedTranslations = editedTranslations.map(({ id, question, options }) => ({
        id,
        question,
        options,
      }));

      await applyTranslations({
        translations: cleanedTranslations,
      });

      toast.success(
        questionIds.length === 1
          ? "Question translated successfully"
          : `${questionIds.length} questions translated successfully`
      );

      onSuccess?.();
      handleClose();
    } catch (error) {
      handleError(error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleClose = () => {
    setStep("select");
    setTargetLanguage("");
    setEditedTranslations([]);
    setLanguagePopoverOpen(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl flex flex-col max-h-[85vh]">
        {step === "select" && (
          <>
            <DialogHeader>
              <DialogTitle>
                Translate{" "}
                {questionIds.length === 1
                  ? "Question"
                  : `${questionIds.length} Questions`}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <div className="space-y-2">
                <Label>Select target language</Label>
                <Popover
                  open={languagePopoverOpen}
                  onOpenChange={setLanguagePopoverOpen}
                  modal={true}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={languagePopoverOpen}
                      className="w-full justify-between"
                    >
                      {targetLanguage
                        ? LANGUAGES.find(
                            (lang) => lang.value === targetLanguage
                          )?.label
                        : "Choose a language..."}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="p-0 w-[--radix-popover-trigger-width]"
                    align="start"
                  >
                    <Command>
                      <CommandInput placeholder="Search language..." />
                      <CommandList>
                        <CommandEmpty>No language found.</CommandEmpty>
                        <ScrollArea className="max-h-[300px] overflow-y-auto" >
                          <CommandGroup>
                            {LANGUAGES.map((lang) => (
                              <CommandItem
                                key={lang.value}
                                value={lang.label}
                                onSelect={() => {
                                  setTargetLanguage(lang.value);
                                  setLanguagePopoverOpen(false);
                                }}
                              >
                                {lang.label}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </ScrollArea>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {questions && questions.length > 0 && questions.length <= 3 && (
                <div className="space-y-2">
                  <Label>
                    Original Question{questions.length > 1 ? "s" : ""} Preview:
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
                            {q.options.length} options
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
                disabled={isTranslating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleTranslate}
                disabled={isTranslating || !targetLanguage}
              >
                {isTranslating ? "Translating..." : "Translate"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "preview" && (
          <>
            <DialogHeader>
              <DialogTitle>Review Translation</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 overflow-y-auto flex-1">
              <div className="text-sm text-muted-foreground">
                Language:{" "}
                <span className="font-medium">
                  {LANGUAGES.find((l) => l.value === targetLanguage)?.label}
                </span>
              </div>

              <div className="space-y-6">
                {editedTranslations.map((translation, idx) => (
                  <div
                    key={translation.id}
                    className={cn(
                      "space-y-3",
                      editedTranslations.length > 1 && "border rounded-lg p-3"
                    )}
                  >
                    {editedTranslations.length > 1 && (
                      <div className="text-xs font-medium text-muted-foreground">
                        Question {idx + 1} of {editedTranslations.length}
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label>Question Text:</Label>
                      <div
                        className="custom-prose p-3 bg-muted/50 rounded-md"
                        dangerouslySetInnerHTML={{
                          __html: translation.question,
                        }}
                      />
                    </div>

                    {translation.options && translation.options.length > 0 && (
                      <div className="flex flex-col gap-1 mt-4">
                        {translation.options.map(
                          (option: any, optIdx: number) => (
                            <div
                              key={option.id}
                              className={cn(
                                "flex flex-row gap-2",
                                option.isCorrect ? "text-primary" : "text-muted-foreground"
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
                    )}
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter className="border-t pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isTranslating}
              >
                Cancel
              </Button>
              <Button onClick={handleApply} disabled={isTranslating}>
                {isTranslating ? "Applying..." : "Apply"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
