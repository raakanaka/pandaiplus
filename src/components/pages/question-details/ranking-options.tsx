import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DotsSixVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsSixVertical";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { Reorder, useDragControls } from "motion/react";
import { nanoid } from "nanoid";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { DataModel } from "@convex/_generated/dataModel";
import LayoutTransition from "@/components/layout/layout-transition";

export const RankingSettings = ({
  scoringType,
  onScoringTypeChange,
}: {
  scoringType: "exact" | "per-position";
  onScoringTypeChange: (type: "exact" | "per-position") => void;
}) => {
  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Scoring Method</Label>
          <Select
            value={scoringType}
            onValueChange={(value) => onScoringTypeChange(value as "exact" | "per-position")}
          >
            <SelectTrigger className="h-8 w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="exact">Exact Match</SelectItem>
              <SelectItem value="per-position">Per Position</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className="text-xs text-muted-foreground">
          {scoringType === "exact"
            ? "Participant must rank all items in the exact correct order to earn points."
            : "Participant earns partial credit for each item in the correct position."}
        </p>
      </div>
    </div>
  );
};

export const RankingOptions = ({
  value,
  onChange,
  isDisabled = false,
}: {
  value: NonNullable<DataModel["question"]["document"]["options"]>;
  onChange: (options: NonNullable<DataModel["question"]["document"]["options"]>) => void;
  isDisabled?: boolean;
}) => {
  const maxOptions = 10;
  const minOptions = 2;

  // Auto-initialize with default items if empty
  useEffect(() => {
    if (!value || value.length === 0) {
      const defaultItems = Array.from({ length: 3 }, () => ({
        id: nanoid(5),
        text: "",
        isCorrect: true,
      }));
      onChange(defaultItems);
    }
  }, [value, onChange]);

  // Validation
  const hasTooFewOptions = value.length < minOptions;
  const hasEmptyOptions = value.some((option) => !option.text || option.text.trim() === "");

  return (
    <LayoutTransition className="flex flex-col gap-2">
      <Reorder.Group
        className="flex flex-col gap-2 mt-2 text-sm"
        onReorder={(newOrder) => {
          if (!isDisabled) {
            onChange(newOrder);
          }
        }}
        values={value}
      >
        {value.map((option, index) => (
          <RankingOptionItem
            key={option.id}
            option={option}
            index={index}
            onChange={(updates) => {
              if (isDisabled) return;
              onChange(value.map((item) => (item.id === option.id ? { ...item, ...updates } : item)));
            }}
            onDelete={() => {
              if (isDisabled || value.length <= minOptions) return;
              onChange(value.filter((item) => item.id !== option.id));
            }}
            isDisabled={isDisabled}
            canDelete={value.length > minOptions}
          />
        ))}
      </Reorder.Group>

      {/* Add Item Button */}
      {!isDisabled && value.length < maxOptions && (
        <div className="mt-4 mx-auto">
          <Button
            variant="outline"
            className="w-max border-dashed"
            onClick={() => {
              const newOption = {
                id: nanoid(5),
                text: "",
                isCorrect: true,
              };
              onChange([...value, newOption]);
            }}
          >
            <PlusIcon className="mr-2" />
            Add Item
          </Button>
        </div>
      )}

      {/* Validation warnings */}
      {hasTooFewOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least {minOptions} items are required
        </div>
      )}
      {hasEmptyOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          All items must have text content
        </div>
      )}
    </LayoutTransition>
  );
};

const RankingOptionItem = ({
  option,
  index,
  onChange,
  onDelete,
  isDisabled = false,
  canDelete = true,
}: {
  option: NonNullable<DataModel["question"]["document"]["options"]>[number];
  index: number;
  onChange: (updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>) => void;
  onDelete: () => void;
  isDisabled?: boolean;
  canDelete?: boolean;
}) => {
  const control = useDragControls();
  const isEmptyOption = !option.text || option.text.trim() === "";

  return (
    <Reorder.Item
      value={option}
      className="flex flex-row items-center gap-2"
      dragListener={false}
      dragControls={control}
    >
      {/* Rank number badge */}
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary text-sm font-semibold shrink-0">
        #{index + 1}
      </div>

      {/* Text input */}
      <Input
        placeholder={`Item ${index + 1}`}
        className={cn("h-9 flex-1", isEmptyOption && "border-destructive")}
        value={option.text}
        onChange={(e) => {
          if (isDisabled) return;
          onChange({ text: e.target.value });
        }}
        disabled={isDisabled}
      />

      {/* Drag handle and delete */}
      {!isDisabled && (
        <div className="flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onPointerDown={(e) => control.start(e)}
                variant="ghost"
                size="icon"
                className="cursor-grab active:cursor-grabbing"
              >
                <DotsSixVerticalIcon className="text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Drag to set correct order</TooltipContent>
          </Tooltip>
          {canDelete && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onDelete}>
                  <TrashIcon className="text-muted-foreground" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete item</TooltipContent>
            </Tooltip>
          )}
        </div>
      )}
    </Reorder.Item>
  );
};
