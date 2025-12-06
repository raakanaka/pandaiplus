import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { InfoIcon } from "@phosphor-icons/react/dist/csr/Info";
import { QuestionIcon } from "@phosphor-icons/react/dist/csr/Question";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import DialogAddQuestion from "@/components/shared/dialog-add-question";
import { AnimatePresence } from "motion/react";
import SectionDropdown from "./section-dropdown";
import QuestionCard from "@/components/shared/question-card";
import EditSectionTitleDialog from "./edit-section-title-dialog";
import EditSectionDurationDialog from "./edit-section-duration-dialog";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { BooksIcon } from "@phosphor-icons/react/dist/csr/Books";
import type { MenuAction } from "@/components/shared/question-card.types";
import { PencilIcon } from "@phosphor-icons/react/dist/csr/Pencil";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { PlusCircleIcon } from "@phosphor-icons/react/dist/csr/PlusCircle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DialogTranslateQuestion from "@/components/shared/dialog-translate-question";
import DialogRegenerateOptions from "@/components/shared/dialog-regenerate-options";
import DialogAddOptions from "@/components/shared/dialog-add-options";

export default function QuestionsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { selectedSectionId?: string };
  const [deletingQuestionId, setDeletingQuestionId] = useState<Id<"question"> | null>(null);

  // Dialog state
  const [translateDialogOpen, setTranslateDialogOpen] = useState(false);
  const [regenerateDialogOpen, setRegenerateDialogOpen] = useState(false);
  const [addOptionsDialogOpen, setAddOptionsDialogOpen] = useState(false);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Id<"question">[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<Id<"question"> | null>(null);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  // Check if test is finished
  const isTestFinished = !!test?.finishedAt;

  // Fetch test sections with questions
  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  // Get selected section from URL search params
  const selectedSectionId = search.selectedSectionId as
    | Id<"testSection">
    | undefined;

  // Set selected section when sections load or validate after deletion
  useEffect(() => {
    if (sections && sections.length > 0) {
      const currentSectionExists = selectedSectionId
        ? sections.some((s) => s._id === selectedSectionId)
        : false;

      if (!selectedSectionId || !currentSectionExists) {
        navigate({
          from: "/app/tests/$testId/questions",
          /* @ts-ignore */
          search: { selectedSectionId: sections[0]._id as string },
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
  const changeQuestionOrder = useMutation(api.organizer.question.changeOrder).withOptimisticUpdate(
    (localStore, args) => {
      const currentValue = localStore.getQuery(api.organizer.testSection.getByTestId, {
        testId: testId as Id<"test">,
      });
      if (!currentValue) return;

      const orderMap = new Map(args.questionIds.map(({ questionId, order }) => [questionId, order]));

      const updatedSections = currentValue.map((section) => ({
        ...section,
        questions: section.questions
          .map((q) => ({ ...q, order: orderMap.get(q._id) ?? q.order }))
          .sort((a, b) => a.order - b.order),
      }));

      localStore.setQuery(
        api.organizer.testSection.getByTestId,
        { testId: testId as Id<"test"> },
        updatedSections
      );
    }
  );
  const deleteQuestion = useMutation(api.organizer.question.deleteById);

  // Question handlers
  const handleMoveQuestionUp = (currentIndex: number) => {
    if (currentIndex === 0) return;
    const currentQuestion = questions[currentIndex];
    const previousQuestion = questions[currentIndex - 1];
    changeQuestionOrder({
      questionIds: [
        { questionId: previousQuestion._id, order: currentQuestion.order },
        { questionId: currentQuestion._id, order: previousQuestion.order },
      ],
    });
  };

  const handleMoveQuestionDown = (currentIndex: number) => {
    if (currentIndex === questions.length - 1) return;
    const currentQuestion = questions[currentIndex];
    const nextQuestion = questions[currentIndex + 1];
    changeQuestionOrder({
      questionIds: [
        { questionId: nextQuestion._id, order: currentQuestion.order },
        { questionId: currentQuestion._id, order: nextQuestion.order },
      ],
    });
  };

  const handleDeleteQuestion = async (questionId: Id<"question">) => {
    try {
      setDeletingQuestionId(questionId);
      await deleteQuestion({ id: questionId });
      toast.success("Question deleted successfully");
    } catch (error) {
      console.error("Failed to delete question:", error);
      toast.error("Failed to delete question");
    } finally {
      setDeletingQuestionId(null);
    }
  };

  // AI action handlers
  const handleTranslate = (questionId: Id<"question">) => {
    setSelectedQuestionIds([questionId]);
    setTranslateDialogOpen(true);
  };

  const handleRegenerateOptions = (questionId: Id<"question">) => {
    setSelectedQuestionIds([questionId]);
    setRegenerateDialogOpen(true);
  };

  const handleAddOptions = (questionId: Id<"question">) => {
    setSelectedQuestionId(questionId);
    setAddOptionsDialogOpen(true);
  };

  // Batch AI action handlers
  const handleTranslateAll = () => {
    if (!questions || questions.length === 0) {
      toast.info("No questions to translate");
      return;
    }
    setSelectedQuestionIds(questions.map((q: any) => q._id));
    setTranslateDialogOpen(true);
  };

  // Helper function to create menu actions for a question
  const createMenuActions = (question: any): MenuAction[] => {
    const menuActions: MenuAction[] = [];

    // AI Actions (only if test is not finished)
    if (!isTestFinished) {
      menuActions.push(
        {
          title: "Translate",
          icon: TranslateIcon,
          onClick: () => handleTranslate(question._id),
        },
        {
          title: "Regenerate Options",
          icon: ArrowsClockwiseIcon,
          onClick: () => handleRegenerateOptions(question._id),
          showWhen: (q) => q.type === "multiple-choice" || q.type === "yes-or-no",
        },
        {
          title: "Add Options",
          icon: PlusCircleIcon,
          onClick: () => handleAddOptions(question._id),
          showWhen: (q) => q.type === "text-field",
        }
      );
    }

    // Edit action
    menuActions.push({
      title: "Edit",
      icon: PencilIcon,
      onClick: () =>
        navigate({
          to: "/app/questions/details",
          search: {
            questionId: question._id,
            selectedSectionId: selectedSectionId as string,
            testId: testId as Id<"test">,
          },
        }),
    });

    // Delete action (only if test is not finished)
    if (!isTestFinished) {
      menuActions.push({
        title: "Delete",
        icon: TrashIcon,
        variant: "destructive",
        alert: {
          title: "Delete Question",
          description: "This action cannot be undone. This will permanently delete the question.",
          confirmButton: "Delete",
          cancelButton: "Cancel",
        },
        onClick: () => handleDeleteQuestion(question._id),
      });
    }

    return menuActions;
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
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <QuestionIcon />
          </EmptyMedia>
          <EmptyTitle>No sections found</EmptyTitle>
          <EmptyDescription>
            Create a section to start adding questions to your test.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div>
      {/* Finished test warning */}
      {isTestFinished && (
        <Alert className="mb-4">
          <InfoIcon />
          <AlertTitle>
            This test has ended. Questions cannot be added or removed to preserve the integrity of submitted results.
          </AlertTitle>
        </Alert>
      )}

      <div className="flex flex-col md:flex-row md:justify-between gap-3">
        {/* Section selector */}
        <div className="flex flex-row gap-2 flex-wrap">
          <SectionDropdown
            sections={sections}
            selectedSectionId={selectedSectionId}
            testId={testId as Id<"test">}
          />
          {sections.length > 1 && selectedSectionId && (
            <>
              <EditSectionTitleDialog sectionId={selectedSectionId} />
              {test?.useSectionDurations && (
                <EditSectionDurationDialog
                  sectionId={selectedSectionId}
                  testId={testId as Id<"test">}
                  disabled={false}
                />
              )}
            </>
          )}
        </div>

        {/* Search and actions */}
        <div className="flex flex-row gap-2">
          <Input placeholder="Search" className="flex-1 md:w-64 md:flex-none" />
          {questions.length > 0 && !isTestFinished && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0">
                  <SparkleIcon size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={handleTranslateAll}>
                  <TranslateIcon className="mr-2" size={16} />
                  Translate All
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {selectedSectionId && !isTestFinished && (
            <DialogAddQuestion
              testId={testId}
              referenceId={selectedSectionId}
              order={(questions?.length || 0) + 1}
              triggerButton={
                <Button rounded={false} variant={"outline"} className="shrink-0">
                  <span className="hidden sm:inline">Add Question</span>
                  <span className="sm:hidden">Add</span>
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
        <div className="mt-8 border rounded-xl p-8 md:p-12">
          {isTestFinished ? (
            <Empty className="border-0 p-0">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BooksIcon />
                </EmptyMedia>
                <EmptyTitle>No questions</EmptyTitle>
                <EmptyDescription>
                  This section doesn't have any questions.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col items-center text-center">
              <div className="size-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                <QuestionIcon className="size-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">This section is empty</h3>
              <p className="text-muted-foreground mt-1">
                Add questions to build your assessment
              </p>

              <div className="flex items-center gap-2 mt-6">
                <DialogAddQuestion
                  testId={testId}
                  referenceId={selectedSectionId}
                  order={1}
                  triggerButton={
                    <Button variant="secondary-outline">
                      <PencilIcon /> Create from Scratch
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

                <Button
                  variant="secondary-outline"
                  onClick={() =>
                    navigate({ to: "/app/questions/create/import" })
                  }
                >
                  <SparkleIcon /> Generate with AI
                </Button>
              </div>

              <DialogAddQuestion
                testId={testId}
                referenceId={selectedSectionId}
                order={1}
                initialTab="question-bank"
                triggerButton={
                  <Button variant="link" className="mt-2 text-muted-foreground">
                    Or Import from Question Bank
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
        </div>
      )}

      {/* Questions list */}
      {questions.length > 0 && (
        <div className="flex flex-col mt-4 gap-4">
          <AnimatePresence mode="popLayout">
            {questions.map((question, index) => (
              <QuestionCard
                key={question._id}
                question={question}
                index={index}
                totalQuestions={questions.length}
                onCardClick={() =>
                  navigate({
                    to: "/app/questions/details",
                    search: {
                      questionId: question._id,
                      selectedSectionId: selectedSectionId as string,
                      testId: testId as Id<"test">,
                    },
                  })
                }
                onMoveUp={!isTestFinished ? handleMoveQuestionUp : undefined}
                onMoveDown={!isTestFinished ? handleMoveQuestionDown : undefined}
                menus={createMenuActions(question)}
                isDeleting={deletingQuestionId === question._id}
                mode={isTestFinished ? "readonly" : "editable"}
                questionTextClamp={4}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Translate Dialog */}
      <DialogTranslateQuestion
        open={translateDialogOpen}
        onOpenChange={setTranslateDialogOpen}
        questionIds={selectedQuestionIds}
        questions={
          selectedQuestionIds.length <= 3
            ? questions?.filter((q: any) => selectedQuestionIds.includes(q._id))
            : undefined
        }
        onSuccess={() => {
          // Questions will be automatically updated via Convex reactivity
        }}
      />

      {/* Regenerate Options Dialog */}
      <DialogRegenerateOptions
        open={regenerateDialogOpen}
        onOpenChange={setRegenerateDialogOpen}
        questionIds={selectedQuestionIds}
        questions={
          selectedQuestionIds.length <= 3
            ? questions?.filter((q: any) => selectedQuestionIds.includes(q._id))
            : undefined
        }
        onSuccess={() => {
          // Questions will be automatically updated via Convex reactivity
        }}
      />

      {/* Add Options Dialog */}
      {selectedQuestionId && (
        <DialogAddOptions
          open={addOptionsDialogOpen}
          onOpenChange={setAddOptionsDialogOpen}
          questionId={selectedQuestionId}
          question={questions?.find((q: any) => q._id === selectedQuestionId)}
          onSuccess={() => {
            // Questions will be automatically updated via Convex reactivity
          }}
        />
      )}
    </div>
  );
}
