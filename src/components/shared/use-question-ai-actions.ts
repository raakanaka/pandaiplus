import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { MenuAction } from "./question-card.types";
import type { Id } from "@convex/_generated/dataModel";
import type { FunctionReturnType } from "convex/server";

// Placeholder icons - will be replaced with actual imports when implementing
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { LightbulbIcon } from "@phosphor-icons/react/dist/csr/Lightbulb";
import { PlusCircleIcon } from "@phosphor-icons/react/dist/csr/PlusCircle";

type Question = FunctionReturnType<
  typeof api.organizer.testSection.getByTestId
>[number]["questions"][number];

interface UseQuestionAIActionsProps {
  question: Question;
  onTranslate?: (questionId: Id<"question">) => void;
  onRegenerateOptions?: (questionId: Id<"question">) => void;
  onValidate?: (questionId: Id<"question">) => void;
  onGenerateExplanation?: (questionId: Id<"question">) => void;
  onAddOptions?: (questionId: Id<"question">) => void;
}

export const useQuestionAIActions = ({
  question,
  onTranslate,
  onRegenerateOptions,
  onValidate,
  onGenerateExplanation,
  onAddOptions,
}: UseQuestionAIActionsProps) => {
  const [isLoading, setIsLoading] = useState(false);

  // TODO: Wire up actual Convex actions when backend is implemented
  // const translateAction = useAction(api.ai.questionActions.translate);
  // const regenerateOptionsAction = useAction(api.ai.questionActions.regenerateOptions);
  // const validateAction = useAction(api.ai.questionActions.validate);
  // const generateExplanationAction = useAction(api.ai.questionActions.generateExplanation);

  const aiActions: MenuAction[] = [
    {
      title: "Translate",
      icon: TranslateIcon,
      onClick: () => {
        if (onTranslate) {
          setIsLoading(true);
          onTranslate(question._id);
          // Will set loading false after action completes
        }
      },
    },
    {
      title: "Regenerate Options",
      icon: ArrowsClockwiseIcon,
      onClick: () => {
        if (onRegenerateOptions) {
          setIsLoading(true);
          onRegenerateOptions(question._id);
        }
      },
      showWhen: (q) => q.type === "multiple-choice" || q.type === "yes-or-no",
    },
    {
      title: "Add Options",
      icon: PlusCircleIcon,
      onClick: () => {
        if (onAddOptions) {
          setIsLoading(true);
          onAddOptions(question._id);
        }
      },
      showWhen: (q) => q.type === "text-field",
    },
    {
      title: "Validate",
      icon: CheckCircleIcon,
      onClick: () => {
        if (onValidate) {
          setIsLoading(true);
          onValidate(question._id);
        }
      },
    },
    {
      title: "Add Explanation",
      icon: LightbulbIcon,
      onClick: () => {
        if (onGenerateExplanation) {
          setIsLoading(true);
          onGenerateExplanation(question._id);
        }
      },
    },
  ];

  return {
    aiActions,
    isLoading,
    setIsLoading,
  };
};
