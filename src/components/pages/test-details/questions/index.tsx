import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { FilterIcon, PlusIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import DialogAddQuestion from "@/components/shared/dialog-add-question";
import { AnimatePresence } from "motion/react";
import SectionDropdown from "./section-dropdown";
import QuestionCard from "./question-card";
import ManagementDialogs from "./management-dialogs";

export default function QuestionsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { selectedSectionId?: string };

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
      <div className="flex flex-col gap-4">
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No sections found. Please create a section first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-row justify-between mb-4">
        <SectionDropdown
          sections={sections}
          selectedSectionId={selectedSectionId}
          isReorderingMode={isReorderingMode}
          onAddSection={handleAddSection}
          onEditSection={handleEditSection}
          onDeleteSection={setSelectedSectionToDelete}
          onMoveSectionUp={handleMoveSectionUp}
          onMoveSectionDown={handleMoveSectionDown}
          onToggleReorderMode={() => setIsReorderingMode(!isReorderingMode)}
        />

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
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Management Dialogs */}
      <ManagementDialogs
        editingSectionId={editingSectionId}
        editingSectionTitle={editingSectionTitle}
        onEditingSectionTitleChange={setEditingSectionTitle}
        onSaveSection={handleSaveSection}
        onCancelEditSection={() => {
          setEditingSectionId(null);
          setEditingSectionTitle("");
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
