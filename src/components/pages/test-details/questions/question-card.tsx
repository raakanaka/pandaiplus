import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { DotsThreeVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsThreeVertical";
import { CursorIcon } from "@phosphor-icons/react/dist/csr/Cursor";
import { motion } from "motion/react";
import DeleteQuestionDialog from "./delete-question-dialog";

type QuestionOption = {
  id: string;
  text: string;
  isCorrect: boolean;
};

type Question = {
  _id: Id<"question">;
  order: number;
  question: string;
  options?: QuestionOption[];
};

interface QuestionCardProps {
  question: Question;
  index: number;
  totalQuestions: number;
  testId: Id<"test">;
  selectedSectionId: Id<"testSection">;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  isDisabled?: boolean;
}

export default function QuestionCard({
  question,
  index,
  totalQuestions,
  testId,
  selectedSectionId,
  onMoveUp,
  onMoveDown,
  isDisabled = false,
}: QuestionCardProps) {
  const navigate = useNavigate();

  const handleNavigateToDetails = () => {
    navigate({
      to: "/app/questions/details",
      search: {
        questionId: question._id,
        selectedSectionId: selectedSectionId as string,
        testId: testId,
      },
    });
  };

  return (
    <motion.div
      onClick={handleNavigateToDetails}
      layout
      exit={{ opacity: 0, y: -10 }}
      transition={{
        layout: { duration: 0.3, ease: "easeInOut" },
        opacity: { duration: 0.2 },
        y: { duration: 0.2 },
      }}
      className={cn(
        "p-4 rounded-xs group border cursor-default transition-opacity text-start",
        isDisabled ? "opacity-60" : "active:opacity-70"
      )}
    >
      {/* Question Header */}
      <div className="flex flex-row gap-2 items-center justify-between">
        <Button variant={"secondary"} size={"xs"} rounded={false}>
          Question {question.order}
        </Button>
        <div className="flex flex-row gap-2 items-center justify-end">
          <Badge
            variant={"secondary"}
            className="opacity-0 mr-2 group-hover:opacity-100 transition-opacity duration-100"
          >
            <CursorIcon size={16} /> {isDisabled ? "Click to view" : "Click to see details"}
          </Badge>
          {!isDisabled && (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onMoveUp(index);
              }}
              variant={"secondary"}
              size={"icon-xs"}
              rounded={false}
              className={cn(
                "opacity-0 group-hover:opacity-100 transition-opacity duration-100",
                index === 0 && "hidden"
              )}
              disabled={index === 0}
            >
              <ArrowUpIcon />
            </Button>
          )}
          {!isDisabled && (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onMoveDown(index);
              }}
              variant={"secondary"}
              size={"icon-xs"}
              rounded={false}
              className={cn(
                "opacity-0 group-hover:opacity-100 transition-opacity duration-100",
                index === totalQuestions - 1 && "hidden"
              )}
              disabled={index === totalQuestions - 1}
            >
              <ArrowDownIcon />
            </Button>
          )}
          {!isDisabled && (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  size={"icon-xs"}
                  variant={"ghost"}
                  rounded={false}
                  onClick={(e) => e.stopPropagation()}
                >
                  <DotsThreeVerticalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48" align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigateToDetails();
                  }}
                >
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={(e) => e.preventDefault()}
                  asChild
                >
                  <div>
                    <DeleteQuestionDialog questionId={question._id} />
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Question Text */}
      <div
        className="mt-2 line-clamp-4 custom-prose max-w-none"
        dangerouslySetInnerHTML={{ __html: question.question }}
      />

      {/* Question options */}
      {question.options && question.options.length > 0 && (
        <div className="flex flex-col gap-1 mt-4">
          {question.options.map((option, optionIndex) => (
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
                  option.isCorrect
                    ? "text-primary font-medium"
                    : "text-muted-foreground"
                )}
              >
                {String.fromCharCode(65 + optionIndex).toLocaleLowerCase()}.
              </p>
              <p className="line-clamp-1">{option.text}</p>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
