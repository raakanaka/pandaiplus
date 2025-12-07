import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { MagnifyingGlassPlusIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlassPlus";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { QuestionOption } from "./types";

interface ImageChoiceAnswerProps {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  options: QuestionOption[] | undefined;
  allowMultipleAnswers?: boolean;
}

export function ImageChoiceAnswer({
  questionId,
  testAttemptId,
  options,
  allowMultipleAnswers,
}: ImageChoiceAnswerProps) {
  const [zoomImage, setZoomImage] = useState<{ url: string; alt: string } | null>(null);

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  const saveAnswer = useMutation(api.participant.testAttemptAnswer.setAnswer).withOptimisticUpdate(
    (localStore, args) => {
      const current = localStore.getQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
      if (!current) return;

      const idx = current.findIndex(a => a.questionId === questionId);
      if (idx >= 0) {
        const updated = [...current];
        updated[idx] = { ...updated[idx], answerOptions: args.answerOptions };
        localStore.setQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId }, updated);
      } else {
        localStore.setQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId }, [
          ...current,
          {
            _id: `temp_${questionId}` as Id<"testAttemptAnswer">,
            _creationTime: Date.now(),
            testId: "" as Id<"test">,
            testAttemptId,
            questionId,
            testSectionId: "" as Id<"testSection">,
            answerOptions: args.answerOptions,
          },
        ]);
      }
    }
  );

  if (!options) return null;

  const selectedIds = answer?.answerOptions || [];

  const handleClick = (optionId: string) => {
    if (allowMultipleAnswers) {
      const newIds = selectedIds.includes(optionId)
        ? selectedIds.filter(id => id !== optionId)
        : [...selectedIds, optionId];
      saveAnswer({ questionId, testAttemptId, answerOptions: newIds });
    } else {
      saveAnswer({ questionId, testAttemptId, answerOptions: [optionId] });
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2 mt-3">
        {options.map((option, index) => {
          const isSelected = selectedIds.includes(option.id);
          return (
            <div
              key={option.id}
              className={cn(
                "relative size-[100px] rounded-md overflow-hidden transition-all border border-border",
                isSelected && "outline-2 outline-primary outline-offset-2"
              )}
            >
              {option.mediaUrl && (
                <button
                  type="button"
                  onClick={() => handleClick(option.id)}
                  className="w-full h-full"
                >
                  <Image
                    src={option.mediaUrl}
                    alt={option.text || `Option ${String.fromCharCode(65 + index)}`}
                    width={100}
                    height={100}
                    fit="cover"
                    className="w-full h-full object-cover"
                  />
                </button>
              )}

              <button
                type="button"
                onClick={() => handleClick(option.id)}
                className={cn(
                  "absolute top-1 left-1 z-10 h-5 w-5 flex items-center justify-center transition-colors shadow-sm",
                  allowMultipleAnswers ? "rounded-sm border-2" : "rounded-full border-2",
                  isSelected
                    ? "bg-primary border-primary"
                    : "bg-background/80 border-muted-foreground/50"
                )}
              >
                {isSelected && (
                  allowMultipleAnswers
                    ? <CheckIcon className="h-3 w-3 text-primary-foreground" weight="bold" />
                    : <div className="h-2.5 w-2.5 rounded-full bg-primary-foreground" />
                )}
              </button>

              {option.mediaUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomImage({
                      url: option.mediaUrl!,
                      alt: option.text || `Option ${String.fromCharCode(65 + index)}`,
                    });
                  }}
                  className="absolute top-1 right-1 z-10 h-5 w-5 rounded-full bg-background/80 hover:bg-background flex items-center justify-center shadow-sm"
                >
                  <MagnifyingGlassPlusIcon className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <Dialog open={!!zoomImage} onOpenChange={() => setZoomImage(null)}>
        <DialogContent
          className="p-0 sm:p-0 bg-transparent border-none shadow-none max-w-[95vw]"
          onClick={() => setZoomImage(null)}
        >
          <DialogTitle className="sr-only">{zoomImage?.alt}</DialogTitle>
          {zoomImage && (
            <Image
              src={zoomImage.url}
              alt={zoomImage.alt}
              className="overflow-clip max-h-[95vh] w-full h-full max-w-[95vw] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
