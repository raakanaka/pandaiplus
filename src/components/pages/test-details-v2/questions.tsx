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
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  FilterIcon,
  MoreVertical,
  PlusIcon,
  SquareDashedMousePointer,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import DialogAddQuestion from "@/components/shared/dialog-add-question";
import { AnimatePresence, motion } from "motion/react";

export default function QuestionsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();

  // Fetch test sections with questions
  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  // Select the first section by default
  const [selectedSectionId, setSelectedSectionId] = useState<Id<"testSection"> | null>(null);

  // Set selected section when sections load
  useEffect(() => {
    if (sections && sections.length > 0 && !selectedSectionId) {
      setSelectedSectionId(sections[0]._id);
    }
  }, [sections, selectedSectionId]);

  // Get questions for selected section
  const questions = sections?.find(s => s._id === selectedSectionId)?.questions || [];

  // Mutations
  const deleteQuestion = useMutation(api.organizer.question.deleteById);
  const changeOrder = useMutation(api.organizer.question.changeOrder);
  const createSection = useMutation(api.organizer.testSection.create);

  const [selectedQuestionToDelete, setSelectedQuestionToDelete] = useState<
    Id<"question"> | null
  >(null);

  const handleAddSection = async () => {
    try {
      const newSectionId = await createSection({ testId: testId as Id<"test"> });
      toast.success("Section added successfully");
      // Auto-select the newly created section
      setSelectedSectionId(newSectionId);
    } catch (error) {
      toast.error("Failed to add section");
      console.error(error);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!selectedQuestionToDelete) return;

    try {
      await deleteQuestion({ id: selectedQuestionToDelete });
      toast.success("Question deleted successfully");
      setSelectedQuestionToDelete(null);
    } catch (error) {
      toast.error("Failed to delete question");
      console.error(error);
    }
  };

  const handleMoveUp = (currentIndex: number) => {
    if (currentIndex === 0) return;

    const currentQuestion = questions[currentIndex];
    const previousQuestion = questions[currentIndex - 1];

    changeOrder({
      questionIds: [
        { questionId: previousQuestion._id, order: previousQuestion.order + 1 },
        { questionId: currentQuestion._id, order: previousQuestion.order },
      ],
    });
  };

  const handleMoveDown = (currentIndex: number) => {
    if (currentIndex === questions.length - 1) return;

    const currentQuestion = questions[currentIndex];
    const nextQuestion = questions[currentIndex + 1];

    changeOrder({
      questionIds: [
        { questionId: nextQuestion._id, order: nextQuestion.order - 1 },
        { questionId: currentQuestion._id, order: nextQuestion.order },
      ],
    });
  };

  // Loading state
  if (sections === undefined) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-row justify-between mb-4">
          <Skeleton className="h-10 w-32" />
          <div className="flex flex-row gap-2">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  // No sections state
  if (!sections || sections.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div className="text-center py-12">
          <p className="text-muted-foreground">No sections found. Please create a section first.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-row justify-between mb-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant={"secondary"} rounded={false}>
              {sections.length === 1
                ? "Questions"
                : (sections.find(s => s._id === selectedSectionId)?.title || `Section ${sections.find(s => s._id === selectedSectionId)?.order || 1}`)} <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48" align="start">
            {sections.length === 1 ? (
              <DropdownMenuGroup>
                <DropdownMenuLabel>Add more sections?</DropdownMenuLabel>
                <DropdownMenuItem variant="outline" onClick={handleAddSection}>
                  <PlusIcon /> Add Multi-section
                </DropdownMenuItem>
              </DropdownMenuGroup>
            ) : (
              <DropdownMenuGroup>
                <DropdownMenuLabel>Sections</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {sections.map((section) => (
                  <DropdownMenuItem
                    key={section._id}
                    onClick={() => setSelectedSectionId(section._id)}
                    className={cn(
                      selectedSectionId === section._id && "bg-accent"
                    )}
                  >
                    {section.title || `Section ${section.order}`}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleAddSection}>
                  <PlusIcon /> Add Section
                </DropdownMenuItem>
              </DropdownMenuGroup>
            )}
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
          {selectedSectionId && (
            <DialogAddQuestion
              testId={testId}
              referenceId={selectedSectionId}
              order={(questions?.length || 0) + 1}
              triggerButton={
                <Button rounded={false}>
                  <PlusIcon /> Add Question
                </Button>
              }
              onSuccessCreateQuestion={(questionId) => {
                toast.success("Question added successfully");
                navigate({
                  to: "/app/questions/details",
                  search: {
                    questionId,
                    selectedSectionId: selectedSectionId as string,
                    testId: testId as Id<"test">,
                  },
                });
              }}
            />
          )}
        </div>
      </div>
      {/* Empty state for no questions */}
      {questions.length === 0 && selectedSectionId && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground mb-4">No questions yet. Add your first question to get started.</p>
          <DialogAddQuestion
            testId={testId}
            referenceId={selectedSectionId}
            order={1}
            triggerButton={
              <Button rounded={false}>
                <PlusIcon /> Add Question
              </Button>
            }
            onSuccessCreateQuestion={(questionId) => {
              toast.success("Question added successfully");
              navigate({
                to: "/app/questions/details",
                search: {
                  questionId,
                  selectedSectionId: selectedSectionId as string,
                  testId: testId as Id<"test">,
                },
              });
            }}
          />
        </div>
      )}

      {/* Questions list */}
      {questions.length > 0 && (
        <div className="flex flex-col divide-y divide-dashed mt-10">
          <AnimatePresence mode="popLayout">
            {questions.map((question, index) => (
              <motion.button
                type="button"
                onClick={() => {
                  if (!selectedSectionId) return;
                  navigate({
                    to: "/app/questions/details",
                    search: {
                      questionId: question._id,
                      selectedSectionId: selectedSectionId as string,
                      testId: testId as Id<"test">,
                    },
                  });
                }}
                key={question._id}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{
                  layout: { duration: 0.3, ease: "easeInOut" },
                  opacity: { duration: 0.2 },
                  y: { duration: 0.2 }
                }}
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
                  <Button
                    onClick={(e)=>{
                      e.stopPropagation();
                      handleMoveUp(index);
                    }}
                    variant={"outline"}
                    size={"icon-xs"}
                    rounded={false}
                    className={cn(
                      "opacity-0 group-hover:opacity-100 transition-opacity duration-100",
                      index === 0 && "hidden"
                    )}
                    disabled={index === 0}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    onClick={(e)=>{
                      e.stopPropagation();
                      handleMoveDown(index);
                    }}
                    variant={"outline"}
                    size={"icon-xs"}
                    rounded={false}
                    className={cn(
                      "opacity-0 group-hover:opacity-100 transition-opacity duration-100",
                      index === questions.length - 1 && "hidden"
                    )}
                    disabled={index === questions.length - 1}
                  >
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
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!selectedSectionId) return;
                          navigate({
                            to: "/app/questions/details",
                            search: {
                              questionId: question._id,
                              selectedSectionId: selectedSectionId as string,
                              testId: testId as Id<"test">,
                            },
                          });
                        }}
                      >
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedQuestionToDelete(question._id);
                        }}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Question Text - strip HTML tags for preview */}
              <div
                className="mt-2 line-clamp-4 custom-prose max-w-none"
                dangerouslySetInnerHTML={{ __html: question.question }}
              />

              {/* Question options (only for multiple choice and yes/no) */}
              {question.options && question.options.length > 0 && (
                <div className="flex flex-col gap-3 mt-4">
                  {question.options.map((option, optionIndex) => (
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
                        {String.fromCharCode(65 + optionIndex).toLocaleLowerCase()}.
                      </p>
                      <p className="line-clamp-1">{option.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.button>
          ))}
          </AnimatePresence>
        </div>
      )}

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
            <AlertDialogAction onClick={handleDeleteQuestion}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
