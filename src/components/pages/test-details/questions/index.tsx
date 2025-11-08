import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { AlertCircle, FileQuestion } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import DialogAddQuestion from "@/components/shared/dialog-add-question";
import { AnimatePresence } from "motion/react";
import SectionDropdown from "./section-dropdown";
import QuestionCard from "./question-card";
import ManagementDialogs from "./management-dialogs";
import { getErrorMessage } from "@/lib/utils";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";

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
  const deleteQuestion = useMutation(api.organizer.question.deleteById);
  const changeOrder = useMutation(api.organizer.question.changeOrder);
  const createSection = useMutation(api.organizer.testSection.create);
  const deleteSection = useMutation(api.organizer.testSection.remove);
  const updateSection = useMutation(api.organizer.testSection.update);
  const changeSectionOrder = useMutation(api.organizer.testSection.changeOrder);

  // State
  const [selectedQuestionToDelete, setSelectedQuestionToDelete] =
    useState<Id<"question"> | null>(null);
  const [selectedSectionToDelete, setSelectedSectionToDelete] =
    useState<Id<"testSection"> | null>(null);
  const [editingSectionId, setEditingSectionId] =
    useState<Id<"testSection"> | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState("");
  const [editingSectionDuration, setEditingSectionDuration] = useState<number | undefined>(undefined);
  const [isReorderingMode, setIsReorderingMode] = useState(false);

  // Section handlers
  const handleAddSection = async () => {
    try {
      const newSectionId = await createSection({
        testId: testId as Id<"test">,
      });
      toast.success("Section added successfully");
      navigate({
        from: "/app/tests/$testId/questions",
        search: { selectedSectionId: newSectionId },
      });
    } catch (error) {
      toast.error("Failed to add section");
      console.error(error);
    }
  };

  const handleDeleteSection = async () => {
    if (!selectedSectionToDelete || !sections) return;

    if (sections.length === 1) {
      toast.error("Cannot delete the last section");
      setSelectedSectionToDelete(null);
      return;
    }

    const sectionToDelete = selectedSectionToDelete;
    setSelectedSectionToDelete(null);

    try {
      await deleteSection({ sectionId: sectionToDelete });
      toast.success("Section deleted successfully");
    } catch (error) {
      toast.error("Failed to delete section");
      console.error(error);
    }
  };

  const handleEditSection = (
    sectionId: Id<"testSection">,
    currentTitle: string,
    currentDuration?: number
  ) => {
    setEditingSectionId(sectionId);
    setEditingSectionTitle(currentTitle);
    setEditingSectionDuration(currentDuration);
  };

  const handleSaveSection = async () => {
    if (!editingSectionId) return;

    try {
      await updateSection({
        sectionId: editingSectionId,
        data: {
          title: editingSectionTitle,
          duration: editingSectionDuration
        },
      });
      toast.success("Section updated successfully");
      setEditingSectionId(null);
      setEditingSectionTitle("");
      setEditingSectionDuration(undefined);
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update section");
      toast.error(errorMessage);
      console.error(error);
    }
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

  // Question handlers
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
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileQuestion />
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
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            This test has ended. Questions cannot be added, edited, or removed to preserve the integrity of submitted results.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-row justify-between">
        <SectionDropdown
          sections={sections}
          selectedSectionId={selectedSectionId}
          isReorderingMode={isReorderingMode}
          onAddSection={isTestFinished ? undefined : handleAddSection}
          onEditSection={isTestFinished ? undefined : handleEditSection}
          onDeleteSection={isTestFinished ? undefined : setSelectedSectionToDelete}
          onMoveSectionUp={isTestFinished ? undefined : handleMoveSectionUp}
          onMoveSectionDown={isTestFinished ? undefined : handleMoveSectionDown}
          onToggleReorderMode={isTestFinished ? undefined : () => setIsReorderingMode(!isReorderingMode)}
        />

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
        <Empty className="mt-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion />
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
                testId={testId as Id<"test">}
                selectedSectionId={selectedSectionId!}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onDelete={setSelectedQuestionToDelete}
                isDisabled={isTestFinished}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Management Dialogs */}
      <ManagementDialogs
        editingSectionId={editingSectionId}
        editingSectionTitle={editingSectionTitle}
        editingSectionDuration={editingSectionDuration}
        onEditingSectionTitleChange={setEditingSectionTitle}
        onEditingSectionDurationChange={setEditingSectionDuration}
        onSaveSection={handleSaveSection}
        onCancelEditSection={() => {
          setEditingSectionId(null);
          setEditingSectionTitle("");
          setEditingSectionDuration(undefined);
        }}
        selectedSectionToDelete={selectedSectionToDelete}
        onConfirmDeleteSection={handleDeleteSection}
        onCancelDeleteSection={() => setSelectedSectionToDelete(null)}
        sectionToDeleteTitle={
          sections.find((s) => s._id === selectedSectionToDelete)?.title || ""
        }
        selectedQuestionToDelete={selectedQuestionToDelete}
        onConfirmDeleteQuestion={handleDeleteQuestion}
        onCancelDeleteQuestion={() => setSelectedQuestionToDelete(null)}
      />
    </div>
  );
}
