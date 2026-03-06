import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { DotsSixVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsSixVertical";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { Reorder, useDragControls } from "motion/react";
import { nanoid } from "nanoid";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { DataModel } from "@convex/_generated/dataModel";
import LayoutTransition from "@/components/layout/layout-transition";

export const Options = ({
  value,
  onChange,
  allowMultipleAnswers,
  type,
  isDisabled = false,
}: {
  value: DataModel["question"]["document"]["options"];
  onChange: (options: DataModel["question"]["document"]["options"]) => void;
  allowMultipleAnswers: boolean;
  type?: DataModel["question"]["document"]["type"];
  isDisabled?: boolean;
}) => {
  const onChangeOption = (
    option: NonNullable<DataModel["question"]["document"]["options"]>[number]
  ) => {
    if (!value) return;
    onChange(value.map((item) => (item.id === option.id ? option : item)));
  };

  // Calculate validation states
  const correctOptionsCount =
    value?.filter((option) => option.isCorrect)?.length || 0;
  const hasNoCorrectOption = correctOptionsCount === 0;
  const allOptionsCorrect =
    value && value.length > 0 && correctOptionsCount === value.length;
  const hasEmptyOptions = value?.some(
    (option) => !option.text || option.text.trim() === ""
  );
  const hasTooFewOptions = value && value.length < 2;

  // Check for duplicate options
  const hasDuplicateOptions = (() => {
    if (!value) return false;
    const optionTexts = value
      .map((option) => option.text?.trim().toLowerCase())
      .filter((text) => text);
    const uniqueOptionTexts = new Set(optionTexts);
    return uniqueOptionTexts.size < optionTexts.length;
  })();

  const maxOptions =
    type === "multiple-choice" ? 5 : type === "yes-or-no" ? 2 : 0;

  if (!value) return null;

  return (
    <LayoutTransition className="flex flex-col gap-2">
      <Reorder.Group
        className="flex flex-col gap-2 mt-2 text-sm"
        onReorder={(newOrder) => {
          onChange(newOrder);
        }}
        values={value}
      >
        {value.map((option, i) => {
          // Check if this option is a duplicate
          const isDuplicate = !!(
            option.text &&
            option.text.trim() !== "" &&
            value.some(
              (o) =>
                o.id !== option.id &&
                o.text &&
                o.text.trim().toLowerCase() === option.text.trim().toLowerCase()
            )
          );

          return (
            <OptionItem
              option={option}
              index={i}
              onChange={(option) => {
                if (isDisabled) return;
                onChangeOption(option);
              }}
              onClickCorrect={() => {
                if (isDisabled) return;
                if (!allowMultipleAnswers) {
                  onChange(
                    value.map((item) => ({
                      ...item,
                      isCorrect:
                        item.id === option.id ? !option.isCorrect : false,
                    }))
                  );
                } else {
                  // For multiple-choice, toggle the current option's correctness without affecting others
                  onChange(
                    value.map((item) =>
                      item.id === option.id
                        ? { ...item, isCorrect: !item.isCorrect }
                        : item
                    )
                  );
                }
              }}
              key={option.id}
              onDelete={() => {
                if (isDisabled) return;
                onChange(value.filter((item) => item.id !== option.id));
              }}
              isDuplicate={isDuplicate}
              isDisabled={isDisabled}
            />
          );
        })}
      </Reorder.Group>

      {/* Add Option Button */}
      {!isDisabled && value && value.length < maxOptions && (
        <div className="mt-4 mx-auto">
          <Button
            variant="outline"
            className="w-max border-dashed"
            onClick={() => {
              // Only add if we haven't reached the maximum
              if (value.length < maxOptions) {
                const newOption = {
                  id: nanoid(5),
                  text: "",
                  isCorrect: false,
                };
                onChange([...value, newOption]);
              }
            }}
          >
            Add Option
          </Button>
        </div>
      )}

      {/* Validation warnings */}
      {hasNoCorrectOption && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          At least one option must be marked as correct
        </div>
      )}
      {allowMultipleAnswers && allOptionsCorrect && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          Not all options should be marked as correct in multiple-choice
          questions
        </div>
      )}
      {hasEmptyOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          All options must have text content
        </div>
      )}
      {hasTooFewOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          At least two options are required
        </div>
      )}
      {hasDuplicateOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          All options must have unique values
        </div>
      )}
    </LayoutTransition>
  );
};

const OptionItem = ({
  option,
  index,
  onChange,
  onClickCorrect,
  onDelete,
  isDuplicate,
  isDisabled = false,
}: {
  option: NonNullable<DataModel["question"]["document"]["options"]>[number];
  index: number;
  onChange: (
    options: NonNullable<DataModel["question"]["document"]["options"]>[number]
  ) => void;
  onClickCorrect?: () => void;
  onDelete: () => void;
  isDuplicate?: boolean;
  isDisabled?: boolean;
}) => {
  const control = useDragControls();
  const isEmptyOption = !option.text || option.text.trim() === "";

  return (
    <Reorder.Item
      value={option}
      className="flex flex-row items-center gap-1"
      dragListener={false}
      dragControls={control}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size={"icon"}
            className="select-none mr-2"
            variant={option.isCorrect ? "success" : "secondary"}
            onClick={onClickCorrect}
            disabled={isDisabled}
          >
            {option.isCorrect ? (
              <CheckIcon weight="bold" />
            ) : (
              String.fromCharCode(65 + index)
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {option.isCorrect
            ? "This is the correct answer"
            : "Click to mark as correct answer"}
        </TooltipContent>
      </Tooltip>
      <div className="flex-1 flex flex-row items-center gap-2">
        <Input
          placeholder={`Option ${index + 1}`}
          className={cn(
            "h-9 flex-1",
            isEmptyOption ? "border-destructive" : "",
            isDuplicate ? "border-amber-500 bg-warning" : ""
          )}
          value={option.text}
          onChange={(e) => {
            if (isDisabled) return;
            onChange({ ...option, text: e.target.value });
          }}
          disabled={isDisabled}
        />
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <div className="relative w-20">
              <Input
                type="number"
                placeholder="Pts"
                className="h-9 pr-6 pl-2"
                min={0}
                max={100}
                value={option.pointValue ?? ""}
                onChange={(e) => {
                  if (isDisabled) return;
                  const val = e.target.value === "" ? undefined : Number(e.target.value);
                  onChange({ ...option, pointValue: val });
                }}
                disabled={isDisabled}
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">
                pts
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p className="text-sm">Points (Weighted Scoring)</p>
          </TooltipContent>
        </Tooltip>
      </div>
      {!isDisabled && (
        <div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onPointerDown={(e) => control.start(e)}
                variant={"ghost"}
                size={"icon"}
              >
                <DotsSixVerticalIcon className="text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Drag to reorder options</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant={"ghost"} size={"icon"} onClick={onDelete}>
                <TrashIcon className="text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete option</TooltipContent>
          </Tooltip>
        </div>
      )}
    </Reorder.Item>
  );
};
