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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  FilterIcon,
  MoreVertical,
  Pencil,
  PlusIcon,
  SaveIcon,
  SquareDashedMousePointer,
  Trash2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import DialogAddQuestion from "@/components/shared/dialog-add-question";
import { AnimatePresence, motion } from "motion/react";

export default function QuestionsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { selectedSectionId?: string };

  // Fetch test sections with questions
  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  // Get selected section from URL search params
  const selectedSectionId = search.selectedSectionId as Id<"testSection"> | undefined;

  // Set selected section when sections load or validate after deletion
  useEffect(() => {
    if (sections && sections.length > 0) {
      // Check if the currently selected section still exists
      const currentSectionExists = selectedSectionId
        ? sections.some((s) => s._id === selectedSectionId)
        : false;

      // If no section is selected or the selected section doesn't exist, select the first one
      if (!selectedSectionId || !currentSectionExists) {
        navigate({
          from: "/app/tests/$testId/questions",
          search: { selectedSectionId: sections[0]._id },
          replace: true,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections, selectedSectionId]);

  // Get questions for selected section
  const questions =
    sections?.find((s) => s._id === selectedSectionId)?.questions || [];

  // Mutations
  const deleteQuestion = useMutation(api.organizer.question.deleteById);
  const changeOrder = useMutation(api.organizer.question.changeOrder);
  const createSection = useMutation(api.organizer.testSection.create);
  const deleteSection = useMutation(api.organizer.testSection.remove);
  const updateSection = useMutation(api.organizer.testSection.update);
  const changeSectionOrder = useMutation(api.organizer.testSection.changeOrder);

  const [selectedQuestionToDelete, setSelectedQuestionToDelete] =
    useState<Id<"question"> | null>(null);
  const [selectedSectionToDelete, setSelectedSectionToDelete] =
    useState<Id<"testSection"> | null>(null);
  const [editingSectionId, setEditingSectionId] =
    useState<Id<"testSection"> | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState("");
  const [isReorderingMode, setIsReorderingMode] = useState(false);

  const handleAddSection = async () => {
    try {
      const newSectionId = await createSection({
        testId: testId as Id<"test">,
      });
      toast.success("Section added successfully");
      // Auto-select the newly created section
      navigate({
        from: "/app/tests/$testId/questions",
        search: { selectedSectionId: newSectionId },
      });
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

  const handleDeleteSection = async () => {
    if (!selectedSectionToDelete || !sections) return;

    // Prevent deleting the last section
    if (sections.length === 1) {
      toast.error("Cannot delete the last section");
      setSelectedSectionToDelete(null);
      return;
    }

    const sectionToDelete = selectedSectionToDelete;

    // Close the dialog first
    setSelectedSectionToDelete(null);

    try {
      // Perform deletion after dialog is closed
      await deleteSection({ sectionId: sectionToDelete });
      toast.success("Section deleted successfully");
      // The useEffect will automatically select a valid section after deletion
    } catch (error) {
      toast.error("Failed to delete section");
      console.error(error);
    }
  };

  const handleEditSection = (
    sectionId: Id<"testSection">,
    currentTitle: string
  ) => {
    setEditingSectionId(sectionId);
    setEditingSectionTitle(currentTitle);
  };

  const handleSaveSection = async () => {
    if (!editingSectionId) return;

    try {
      await updateSection({
        sectionId: editingSectionId,
        data: { title: editingSectionTitle },
      });
      toast.success("Section updated successfully");
      setEditingSectionId(null);
      setEditingSectionTitle("");
    } catch (error) {
      toast.error("Failed to update section");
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

  const handleMoveSectionUp = (currentIndex: number) => {
    if (!sections || currentIndex === 0) return;

    const currentSection = sections[currentIndex];
    const previousSection = sections[currentIndex - 1];

    changeSectionOrder({
      sectionIds: [
        { sectionId: previousSection._id, order: previousSection.order + 1 },
        { sectionId: currentSection._id, order: previousSection.order },
      ],
    });
  };

  const handleMoveSectionDown = (currentIndex: number) => {
    if (!sections || currentIndex === sections.length - 1) return;

    const currentSection = sections[currentIndex];
    const nextSection = sections[currentIndex + 1];

    changeSectionOrder({
      sectionIds: [
        { sectionId: nextSection._id, order: nextSection.order - 1 },
        { sectionId: currentSection._id, order: nextSection.order },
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
          <p className="text-muted-foreground">
            No sections found. Please create a section first.
          </p>
        </div>
      </div>
    );
  }

  // Get current section for display
  const currentSection = sections?.find((s) => s._id === selectedSectionId);
  const buttonText =
    sections.length === 1
      ? "Questions"
      : currentSection?.title ? `${currentSection.order}. ${currentSection.title}` : `${currentSection?.order}. Section ${currentSection?.order || 1}`;

  return (
    <div>
      <div className="flex flex-row justify-between mb-4">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant={"secondary"} rounded={false}>
              {buttonText} <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64" align="start">
            {sections.length === 1 ? (
              <DropdownMenuGroup>
                <DropdownMenuLabel>Add more sections?</DropdownMenuLabel>
                <DropdownMenuItem variant="outline" onClick={handleAddSection}>
                  <PlusIcon /> Add Multi-section
                </DropdownMenuItem>
              </DropdownMenuGroup>
            ) : (
              <DropdownMenuGroup>
                <div className="flex items-center justify-between px-2 py-1.5">
                  <DropdownMenuLabel className="p-0">Sections</DropdownMenuLabel>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setIsReorderingMode(!isReorderingMode)}
                  >
                    {isReorderingMode ? <SaveIcon /> : <ArrowUpDown />}
                  </Button>
                </div>
                <AnimatePresence mode="popLayout">
                  {sections.map((section, index) => {
                    const isActive = selectedSectionId === section._id;
                    return (
                      <DropdownMenuItem
                        key={section._id}
                        onClick={() => {
                          if (!isReorderingMode) {
                            navigate({
                              from: "/app/tests/$testId/questions",
                              search: { selectedSectionId: section._id },
                            });
                          }
                        }}
                        className={cn(
                          "flex items-center justify-between group",
                          isReorderingMode && "cursor-default"
                        )}
                        variant={isActive ? "secondary" : "default"}
                        asChild
                      >
                        <motion.div
                          layout
                          exit={{ opacity: 0, y: -10 }}
                          transition={{
                            layout: { duration: 0.3, ease: "easeInOut" },
                            opacity: { duration: 0.2 },
                            y: { duration: 0.2 },
                          }}
                        >
                          <span className="flex-1 flex items-center gap-2">
                            {section.title ? `${section.order}. ${section.title}` : `${section.order}. Section ${section.order}`}
                          </span>
                          <div
                            className={cn(
                              "flex items-center gap-1",
                              isReorderingMode
                                ? "opacity-100"
                                : isActive
                                ? "opacity-100 text-primary-foreground"
                                : "opacity-0 group-hover:opacity-100"
                            )}
                          >
                            {isReorderingMode ? (
                              <>
                                {index !== 0 && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-xxs"
                                    rounded={false}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMoveSectionUp(index);
                                    }}
                                  >
                                    <ArrowUp />
                                  </Button>
                                )}
                                {index !== sections.length - 1 && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-xxs"
                                    rounded={false}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMoveSectionDown(index);
                                    }}
                                  >
                                    <ArrowDown />
                                  </Button>
                                )}
                              </>
                            ) : (
                              <>
                                <Button
                                  size="icon-xxs"
                                  variant={"outline"}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditSection(section._id, section.title || "");
                                  }}
                                >
                                  <Pencil className="size-3"/>
                                </Button>
                                <Button
                                  size="icon-xxs"
                                  variant={"destructive"}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSectionToDelete(section._id);
                                  }}
                                >
                                  <Trash2 className="size-3 text-destructive"/>
                                </Button>
                              </>
                            )}
                          </div>
                        </motion.div>
                      </DropdownMenuItem>
                    );
                  })}
                </AnimatePresence>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleAddSection} disabled={isReorderingMode}>
                  <PlusIcon /> Add Section
                </DropdownMenuItem>
              </DropdownMenuGroup>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex flex-row gap-2 flex-1 justify-end">
          <DropdownMenu modal={false}>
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
          <p className="text-muted-foreground mb-4">
            No questions yet. Add your first question to get started.
          </p>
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
              <motion.div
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
                  y: { duration: 0.2 },
                }}
                className={cn(
                  "pb-6 pt-6 group active:opacity-70 cursor-default transition-opacity text-start",
                  index === 0 ? "pt-0" : ""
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
                      <SquareDashedMousePointer size={16} /> Click to see
                      details
                    </Badge>
                    <Button
                      onClick={(e) => {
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
                      onClick={(e) => {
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
                  <div className="flex flex-col gap-3">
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
                          {String.fromCharCode(
                            65 + optionIndex
                          ).toLocaleLowerCase()}
                          .
                        </p>
                        <p className="line-clamp-1">{option.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Delete Question Dialog */}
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

      {/* Delete Section Dialog */}
      <AlertDialog
        open={selectedSectionToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedSectionToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Section</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            section and all questions within it from the test.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSection}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Section
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Section Dialog */}
      <Dialog
        open={editingSectionId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingSectionId(null);
            setEditingSectionTitle("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Section</DialogTitle>
            <DialogDescription>Update the section title</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="section-title">Section Title</Label>
              <Input
                id="section-title"
                value={editingSectionTitle}
                onChange={(e) => setEditingSectionTitle(e.target.value)}
                placeholder="Enter section title"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSaveSection();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditingSectionId(null);
                setEditingSectionTitle("");
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveSection}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
