import { Card } from "@/components/ui/card";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { Circle } from "@phosphor-icons/react/dist/csr/Circle";

interface StreamingQuestionCardProps {
  question: {
    question: string;
    type: "multiple-choice" | "yes-or-no" | "text-field";
    options?: Array<{ text: string; isCorrect: boolean }>;
    explanation?: string;
    difficulty?: string;
  };
  index: number;
  isPartial?: boolean;
}

export function StreamingQuestionCard({ question, index, isPartial }: StreamingQuestionCardProps) {
  return (
    <Card className={`p-6 ${isPartial ? 'opacity-70 border-dashed' : ''}`}>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
            {index + 1}
          </div>
          <div className="flex-1">
            <p className="text-base font-medium leading-relaxed">
              {question.question}
            </p>
            {question.difficulty && (
              <span className="inline-block mt-2 px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">
                {question.difficulty}
              </span>
            )}
          </div>
        </div>

        {question.type === "multiple-choice" && question.options && question.options.length > 0 && (
          <div className="ml-11 space-y-2">
            {question.options.map((option, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                  option.isCorrect
                    ? "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800"
                    : "bg-muted/30 border-transparent"
                }`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {option.isCorrect ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-600" weight="fill" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <span className="text-sm flex-1">{option.text}</span>
              </div>
            ))}
          </div>
        )}

        {question.type === "yes-or-no" && (
          <div className="ml-11 flex gap-2">
            <span className="px-3 py-1.5 text-sm rounded-md bg-muted">Yes</span>
            <span className="px-3 py-1.5 text-sm rounded-md bg-muted">No</span>
          </div>
        )}

        {question.explanation && (
          <div className="ml-11 mt-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Explanation: </span>
              {question.explanation}
            </p>
          </div>
        )}

        {isPartial && (
          <div className="ml-11 text-xs text-muted-foreground italic">
            Generating...
          </div>
        )}
      </div>
    </Card>
  );
}
