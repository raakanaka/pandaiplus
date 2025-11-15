import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { DataModel } from "@convex/_generated/dataModel";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";

const SectionQuestionItem = ({
  question,
}: {
  question: DataModel["question"]["document"];
}) => {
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
      {question.type === "multiple-choice" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs">
            {question.allowMultipleAnswers
              ? "Select all correct answers"
              : "Select the correct answer"}
          </Label>

          {question.allowMultipleAnswers ? (
            <MultipleChoiceMultiOptions options={question.options} />
          ) : (
            <MultipleChoiceSingleOption options={question.options} />
          )}
        </div>
      ) : null}
    </div>
  );
};

const MultipleChoiceMultiOptions = ({
  options,
}: {
  options: DataModel["question"]["document"]["options"];
}) => {
  return (
    <div className="flex flex-col mt-2 gap-3">
      {options?.map((option) => (
        <div key={option.id} className="flex flex-row gap-3 group/checkboxes">
          <Checkbox
            id={option.id}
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
}: {
  options: DataModel["question"]["document"]["options"];
}) => {
  return (
    <RadioGroup className="mt-2 gap-3">
      {options?.map((option) => (
        <div key={option.id} className="flex flex-row gap-3 group/radiogroup">
          <RadioGroupItem
            value={option.id}
            id={option.id}
            className="group-hover/radiogroup:border-primary/50 transition-colors"
          />
          <Label
            htmlFor={option.id}
            className="text-primary/70 leading-7 group-hover/radiogroup:text-primary -mt-1 transition-colors text-[15px] w-full"
          >
            {option.text}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
};

export default SectionQuestionItem;
