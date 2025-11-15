import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn, getErrorMessage } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { useMutation } from "convex/react";
import type { NonUndefined } from "react-hook-form";
import { toast } from "sonner";

const SectionQuestionItem = ({
  question,
  answer,
  testAttemptId,
}: {
  question: DataModel["question"]["document"];
  answer?: DataModel["testAttemptAnswer"]["document"];
  testAttemptId: Id<"testAttempt">;
}) => {
  const setAnswer = useMutation(
    api.participant.testAttemptAnswer.setAnswer
  ).withOptimisticUpdate((localStorage, args) => {
    if (!answer?.testAttemptId) return;

    const answers = localStorage.getQuery(
      api.participant.testAttemptAnswer.getByAttemptId,
      {
        testAttemptId: answer?.testAttemptId,
      }
    );
    if (!answers) return;

    const newAnswers = answers.filter((a) => a._id !== answer._id);
    newAnswers.push({
      ...answer,
      ...args,
    });
    localStorage.setQuery(
      api.participant.testAttemptAnswer.getByAttemptId,
      {
        testAttemptId: answer.testAttemptId,
      },
      newAnswers
    );
  });

  return (
    <div className="group">
      {/* Header */}
      <div className="flex flex-row items-center mb-1 justify-between">
        <Label>Question {question.order}</Label>
        <div className="flex flex-row gap-2 items-start opacity-0 group-hover:opacity-100 transition-opacity duration-100">
          <Button variant={"ghost"} size={"icon-xs"}>
            <DotsThreeIcon className="size-5" weight="bold" />
          </Button>
        </div>
      </div>

      {/* Question */}
      <div
        dangerouslySetInnerHTML={{ __html: question.question }}
        className="custom-prose"
      />

      {/* Type: Multiple Choice */}
      {question.type === "multiple-choice" || question.type === "yes-or-no" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            {question.allowMultipleAnswers
              ? "Select all correct answers"
              : "Select the correct answer"}
          </Label>

          {question.allowMultipleAnswers ? (
            <MultipleChoiceMultiOptions
              options={question.options ?? []}
              answer={answer}
              onAnswerChange={(options) => {
                setAnswer({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: options.map((option) => option.id),
                }).catch((error) => {
                  toast.error(getErrorMessage(error, "Failed to save answer"));
                });
              }}
            />
          ) : (
            <MultipleChoiceSingleOption
              options={question.options}
              answer={answer}
              onAnswerChange={(option) => {
                setAnswer({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: [option.id],
                }).catch((error) => {
                  toast.error(getErrorMessage(error, "Failed to save answer"));
                });
              }}
            />
          )}
        </div>
      ) : null}
    </div>
  );
};

const MultipleChoiceMultiOptions = ({
  options,
  answer,
  onAnswerChange,
}: {
  options: NonUndefined<DataModel["question"]["document"]["options"]>;
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    options: NonUndefined<DataModel["question"]["document"]["options"]>
  ) => void;
}) => {
  const handleCheckboxChange = (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => {
    const currentOptions = answer?.answerOptions || [];
    // Map selected answerOption ids back to full option objects
    const currentSelectedOptions = options.filter((opt) =>
      currentOptions.includes(opt.id)
    );

    let updatedOptions;
    if (currentOptions.includes(option.id)) {
      // Remove unchecked option from selected options
      updatedOptions = currentSelectedOptions.filter(
        (opt) => opt.id !== option.id
      );
    } else {
      // Add newly checked option to selected options
      updatedOptions = [...currentSelectedOptions, option];
    }
    onAnswerChange(updatedOptions);
  };
  return (
    <div className="flex flex-col mt-2 gap-3">
      {options?.map((option) => (
        <div key={option.id} className="flex flex-row gap-3 group/checkboxes">
          <Checkbox
            id={option.id}
            checked={answer?.answerOptions?.includes(option.id)}
            onCheckedChange={(checked) => {
              if (checked) {
                handleCheckboxChange(option);
              } else {
                handleCheckboxChange(option);
              }
            }}
            className="group-hover/checkboxes:border-primary/50 transition-colors"
          />
          <Label
            htmlFor={option.id}
            className="text-primary/70 leading-7 group-hover/checkboxes:text-primary -mt-0.5 transition-colors text-[15px] w-full"
          >
            {option.text}
          </Label>
        </div>
      ))}
    </div>
  );
};

const MultipleChoiceSingleOption = ({
  options,
  answer,
  onAnswerChange,
}: {
  options: DataModel["question"]["document"]["options"];
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => void;
}) => {
  return (
    <RadioGroup
      className="mt-2 gap-3"
      value={answer?.answerOptions?.[0]}
      onValueChange={(value) => {
        const option = options?.find((option) => option.id === value);
        if (!option) return;

        onAnswerChange(option);
      }}
    >
      {options?.map((option) => (
        <div key={option.id} className="flex flex-row gap-3 group/radiogroup">
          <RadioGroupItem
            value={option.id}
            id={option.id}
            className={cn(
              "group-hover/radiogroup:border-primary/50 transition-colors",
              answer?.answerOptions?.[0] === option.id
                ? "border-primary"
                : "border-border"
            )}
          />
          <Label
            htmlFor={option.id}
            className={cn(
              "leading-7 group-hover/radiogroup:text-primary -mt-1 transition-colors text-[15px] w-full",
              answer?.answerOptions?.[0] === option.id
                ? "text-primary"
                : "text-primary/70"
            )}
          >
            {option.text}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
};

export default SectionQuestionItem;
