import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  FilterIcon,
  GripHorizontal,
  MoreVertical,
  PlusIcon,
  SquareDashedMousePointer,
} from "lucide-react";
import { useState } from "react";

export default function QuestionsPage() {
  const [selectedQuestionToDelete, setSelectedQuestionToDelete] = useState<
    number | null
  >(null);
  const navigate = useNavigate();
  return (
    <div>
      <div className="flex flex-row justify-between mb-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant={"secondary"} rounded={false}>
              Questions <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Add more sections?</DropdownMenuLabel>
              <DropdownMenuItem variant="outline">
                <PlusIcon /> Add Multi-section
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex flex-row gap-2 flex-1 justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant={"ghost"} rounded={false} size={"icon"}>
                <FilterIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Question Type</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked>
                  Multiple Choice
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Yes/No</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Text Field</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>File Upload</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>
                  Fill the Blank
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>
                  Audio Response
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>
                  Video Response
                </DropdownMenuCheckboxItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Input placeholder="Search" className="max-w-3xs"></Input>
          <Button rounded={false}>Add Question</Button>
        </div>
      </div>
      <div className="flex flex-col divide-y divide-dashed mt-10">
        {DummyQuestions.map((question, index) => (
          <button
            type="button"
            onClick={() => {
              navigate({
                to: "/app/questions/details",
                search: { questionId: question.id },
              });
            }}
            key={question.id}
            className={cn(
              "pb-6 pt-6 group active:opacity-70 cursor-default transition-opacity text-start",
              index === 0 ? "pt-0" : ""
            )}
          >
            {/* Question Header */}
            <div className="flex flex-row gap-2 items-center justify-between">
              <Button variant={"secondary"} size={"xs"} rounded={false}>
                Question {index + 1}
              </Button>
              <div className="flex flex-row gap-2 items-center justify-end">
                <Badge
                  variant={"secondary"}
                  className="opacity-0 mr-2 group-hover:opacity-100 transition-opacity duration-100"
                >
                  <SquareDashedMousePointer size={16} /> Click to see details
                </Badge>
                <Button onClick={(e)=>{
                  e.stopPropagation()
                }} variant={"outline"} size={"icon-xs"} rounded={false} className="opacity-0 group-hover:opacity-100 transition-opacity duration-100">
                  <ArrowUp />
                </Button>
                <Button onClick={(e)=>{
                  e.stopPropagation()
                }} variant={"outline"} size={"icon-xs"} rounded={false} className="opacity-0 group-hover:opacity-100 transition-opacity duration-100">
                  <ArrowDown />
                </Button>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size={"icon-xs"}
                      variant={"ghost"}
                      rounded={false}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-48" align="end">
                    <DropdownMenuItem>
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedQuestionToDelete(index);
                      }}
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Question Text */}
            <p className="mt-2">{question.text}</p>

            <div className="flex flex-col gap-3 mt-4">
              {question.options.map((option, index) => (
                <div
                  key={option.id}
                  className={cn(
                    "flex flex-row gap-2",
                    option.isCorrect
                      ? "text-primary font-medium"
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
                    {String.fromCharCode(65 + index).toLocaleLowerCase()}.
                  </p>
                  <p className="line-clamp-1">{option.text}</p>
                </div>
              ))}
            </div>
          </button>
        ))}
      </div>

      <AlertDialog
        open={selectedQuestionToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedQuestionToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            question from the test.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setSelectedQuestionToDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const DummyQuestions = [
  {
    id: "q1",
    text: "What is the capital of France?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "Paris", isCorrect: true },
      { id: "o2", text: "London", isCorrect: false },
      { id: "o3", text: "Berlin", isCorrect: false },
      { id: "o4", text: "Madrid", isCorrect: false },
    ],
  },
  {
    id: "q2",
    text: "Which planet is known as the Red Planet?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "Venus", isCorrect: false },
      { id: "o2", text: "Mars", isCorrect: true },
      { id: "o3", text: "Jupiter", isCorrect: false },
      { id: "o4", text: "Saturn", isCorrect: false },
    ],
  },
  {
    id: "q3",
    text: "What is the largest ocean on Earth?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "Atlantic Ocean", isCorrect: false },
      { id: "o2", text: "Indian Ocean", isCorrect: false },
      { id: "o3", text: "Pacific Ocean", isCorrect: true },
      { id: "o4", text: "Arctic Ocean", isCorrect: false },
    ],
  },
  {
    id: "q4",
    text: "Who wrote 'Romeo and Juliet'?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "Charles Dickens", isCorrect: false },
      { id: "o2", text: "William Shakespeare", isCorrect: true },
      { id: "o3", text: "Jane Austen", isCorrect: false },
      { id: "o4", text: "Mark Twain", isCorrect: false },
    ],
  },
  {
    id: "q5",
    text: "What is the smallest prime number?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "0", isCorrect: false },
      { id: "o2", text: "1", isCorrect: false },
      { id: "o3", text: "2", isCorrect: true },
      { id: "o4", text: "3", isCorrect: false },
    ],
  },
  {
    id: "q6",
    text: "Which element has the chemical symbol 'O'?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "Gold", isCorrect: false },
      { id: "o2", text: "Oxygen", isCorrect: true },
      { id: "o3", text: "Osmium", isCorrect: false },
      { id: "o4", text: "Oganesson", isCorrect: false },
    ],
  },
  {
    id: "q7",
    text: "In which year did World War II end?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "1943", isCorrect: false },
      { id: "o2", text: "1944", isCorrect: false },
      { id: "o3", text: "1945", isCorrect: true },
      { id: "o4", text: "1946", isCorrect: false },
    ],
  },
  {
    id: "q8",
    text: "What is the speed of light in vacuum?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "299,792,458 m/s", isCorrect: true },
      { id: "o2", text: "150,000,000 m/s", isCorrect: false },
      { id: "o3", text: "300,000,000 m/s", isCorrect: false },
      { id: "o4", text: "250,000,000 m/s", isCorrect: false },
    ],
  },
  {
    id: "q9",
    text: "Which programming language is known for its use in web development?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "Python", isCorrect: false },
      { id: "o2", text: "JavaScript", isCorrect: true },
      { id: "o3", text: "C++", isCorrect: false },
      { id: "o4", text: "Java", isCorrect: false },
    ],
  },
  {
    id: "q10",
    text: "What is the capital of Japan?",
    type: "multiple-choice",
    options: [
      { id: "o1", text: "Seoul", isCorrect: false },
      { id: "o2", text: "Beijing", isCorrect: false },
      { id: "o3", text: "Tokyo", isCorrect: true },
      { id: "o4", text: "Bangkok", isCorrect: false },
    ],
  },
];
