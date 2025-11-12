import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { QuestionIcon } from "@phosphor-icons/react/dist/csr/Question";
import { useEffect } from "react";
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
  EmptyContent,
} from "@/components/ui/empty";
import { BooksIcon } from "@phosphor-icons/react/dist/csr/Books";

export default function QuestionsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { selectedSectionId?: string };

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
  const changeQuestionOrder = useMutation(api.organizer.question.changeOrder);
  const deleteQuestion = useMutation(api.organizer.question.deleteById);

  // Question handlers
  const handleMoveQuestionUp = (currentIndex: number) => {
    if (currentIndex === 0) return;
    const currentQuestion = questions[currentIndex];
    const previousQuestion = questions[currentIndex - 1];
    changeQuestionOrder({
      questionIds: [
        { questionId: previousQuestion._id, order: previousQuestion.order + 1 },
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
        { questionId: nextQuestion._id, order: nextQuestion.order - 1 },
        { questionId: currentQuestion._id, order: nextQuestion.order },
      ],
    });
  };

  const handleDeleteQuestion = async (questionId: Id<"question">) => {
    try {
      await deleteQuestion({ id: questionId });
      toast.success("Question deleted successfully");
    } catch (error) {
      console.error("Failed to delete question:", error);
      toast.error("Failed to delete question");
    }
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
        <Alert className="mb-4 border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          <WarningCircleIcon className="h-4 w-4" />
          <AlertDescription>
            This test has ended. Questions cannot be added or removed to preserve the integrity of submitted results.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-row justify-between">
        <div className="flex flex-row gap-2">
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

        <div className="flex flex-row gap-2 flex-1 justify-end">
          <Input placeholder="Search" className="max-w-3xs"></Input>
          {selectedSectionId && !isTestFinished && (
            <DialogAddQuestion
              testId={testId}
              referenceId={selectedSectionId}
              order={(questions?.length || 0) + 1}
              triggerButton={
                <Button rounded={false} variant={"outline"}>
                  Add Question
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
        <Empty className="mt-8 border bg-foreground/2">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BooksIcon />
            </EmptyMedia>
            <EmptyTitle>
              {isTestFinished ? "No questions" : "No questions yet"}
            </EmptyTitle>
            <EmptyDescription>
              {isTestFinished
                ? "This section doesn't have any questions."
                : "Get started by adding your first question to this section."}
            </EmptyDescription>
          </EmptyHeader>
          {!isTestFinished && (
            <EmptyContent>
              <DialogAddQuestion
                testId={testId}
                referenceId={selectedSectionId}
                order={1}
                triggerButton={
                  <Button rounded={false} size="lg">
                    Add Question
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
            </EmptyContent>
          )}
        </Empty>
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
                onMoveUp={handleMoveQuestionUp}
                onMoveDown={handleMoveQuestionDown}
                onEdit={() =>
                  navigate({
                    to: "/app/questions/details",
                    search: {
                      questionId: question._id,
                      selectedSectionId: selectedSectionId as string,
                      testId: testId as Id<"test">,
                    },
                  })
                }
                onDelete={() => handleDeleteQuestion(question._id)}
                mode={isTestFinished ? "readonly" : "editable"}
                questionTextClamp={4}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

    </div>
  );
}
