import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { PencilIcon } from "@phosphor-icons/react/dist/csr/Pencil";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import LoadingScreen from "@/components/shared/loading-screen";
import { useState } from "react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { PackageIcon } from "@phosphor-icons/react/dist/csr/Package";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AnimatePresence } from "motion/react";
import { toast } from "sonner";
import DialogAddQuestion from "@/components/shared/dialog-add-question";
import LayoutTransition from "@/components/layout/layout-transition";
import QuestionCard from "@/components/shared/question-card";
import type { MenuAction } from "@/components/shared/question-card.types";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { PlusCircleIcon } from "@phosphor-icons/react/dist/csr/PlusCircle";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DialogTranslateQuestion from "@/components/shared/dialog-translate-question";
import DialogRegenerateOptions from "@/components/shared/dialog-regenerate-options";
import DialogAddOptions from "@/components/shared/dialog-add-options";
import DialogGenerateMoreQuestions from "@/components/shared/dialog-generate-more-questions";

export const Route = createFileRoute("/(organizer)/app/questions/$id")({
  component: ()=> (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Question Bank | Evaly",
      },
      {
        name: "description",
        content: "Manage questions in your bank",
      },
    ],
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const { id } = Route.useParams();

  const questionLibrary = useQuery(api.organizer.questionLibrary.getById, {
    id: id as Id<"questionLibrary">,
  });

  const questions = useQuery(api.organizer.questionLibrary.getQuestions, {
    questionLibraryId: id as Id<"questionLibrary">,
  });

  const updateQuestionLibrary = useMutation(api.organizer.questionLibrary.update);
  const deleteQuestion = useMutation(api.organizer.question.deleteById);
  const changeQuestionOrder = useMutation(api.organizer.question.changeOrder).withOptimisticUpdate(
    (localStore, args) => {
      const currentValue = localStore.getQuery(api.organizer.questionLibrary.getQuestions, {
        questionLibraryId: id as Id<"questionLibrary">,
      });
      if (!currentValue) return;

      const orderMap = new Map(args.questionIds.map(({ questionId, order }) => [questionId, order]));
      const updated = currentValue
        .map((q) => ({ ...q, order: orderMap.get(q._id) ?? q.order }))
        .sort((a, b) => a.order - b.order);

      localStore.setQuery(
        api.organizer.questionLibrary.getQuestions,
        { questionLibraryId: id as Id<"questionLibrary"> },
        updated
      );
    }
  );

  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // AI dialog state
  const [translateDialogOpen, setTranslateDialogOpen] = useState(false);
  const [regenerateDialogOpen, setRegenerateDialogOpen] = useState(false);
  const [addOptionsDialogOpen, setAddOptionsDialogOpen] = useState(false);
  const [generateMoreDialogOpen, setGenerateMoreDialogOpen] = useState(false);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Id<"question">[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<Id<"question"> | null>(null);

  const handleEditBank = () => {
    setEditTitle(questionLibrary?.title || "");
    setEditDescription(questionLibrary?.description || "");
    setIsEditDialogOpen(true);
  };

  const handleUpdateBank = async () => {
    if (!editTitle.trim()) {
      alert("Please enter a title for your question bank.");
      return;
    }

    try {
      setIsUpdating(true);
      await updateQuestionLibrary({
        id: id as Id<"questionLibrary">,
        title: editTitle,
        description: editDescription || undefined,
      });
      toast.success("Question bank updated successfully");
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error("Failed to update question bank:", error);
      alert("Failed to update question bank. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    try {
      setDeletingQuestionId(questionId);
      await deleteQuestion({ id: questionId as Id<"question"> });
      toast.success("Question deleted successfully");
    } catch (error) {
      console.error("Failed to delete question:", error);
      alert("Failed to delete question. Please try again.");
    } finally {
      setDeletingQuestionId(null);
    }
  };

  const handleMoveQuestionUp = async (currentIndex: number) => {
    if (currentIndex === 0 || !questions) return;
    const currentQuestion = questions[currentIndex];
    const previousQuestion = questions[currentIndex - 1];
    await changeQuestionOrder({
      questionIds: [
        { questionId: previousQuestion._id, order: currentQuestion.order },
        { questionId: currentQuestion._id, order: previousQuestion.order },
      ],
    });
  };

  const handleMoveQuestionDown = async (currentIndex: number) => {
    if (!questions || currentIndex === questions.length - 1) return;
    const currentQuestion = questions[currentIndex];
    const nextQuestion = questions[currentIndex + 1];
    await changeQuestionOrder({
      questionIds: [
        { questionId: nextQuestion._id, order: currentQuestion.order },
        { questionId: currentQuestion._id, order: nextQuestion.order },
      ],
    });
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

  // Library-level batch AI action handlers
  const handleTranslateAll = () => {
    if (!questions || questions.length === 0) {
      toast.info("No questions to translate");
      return;
    }
    setSelectedQuestionIds(questions.map((q) => q._id));
    setTranslateDialogOpen(true);
  };

  const handleGenerateMore = () => {
    if (!questions || questions.length === 0) {
      toast.info("Need at least one question to analyze before generating more");
      return;
    }
    setGenerateMoreDialogOpen(true);
  };

  // Helper function to create all menu actions for a question (AI + CRUD)
  const createMenuActions = (question: any): MenuAction[] => {
    const menuActions: MenuAction[] = [];

    // AI Actions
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

    // Edit action - always available
    menuActions.push({
      title: "Edit",
      icon: PencilIcon,
      onClick: () =>
        navigate({
          to: "/app/questions/details",
          search: { questionId: question._id, bankId: id },
        }),
    });

    // Delete action with confirmation
    menuActions.push({
      title: "Delete",
      icon: TrashIcon,
      variant: "destructive",
      alert: {
        title: "Delete Question",
        description:
          "This action cannot be undone. This will permanently delete the question.",
        confirmButton: "Delete",
        cancelButton: "Cancel",
      },
      onClick: () => handleDeleteQuestion(question._id),
      disabled: deletingQuestionId === question._id,
    });

    return menuActions;
  };

  if (questionLibrary === undefined || questions === undefined) {
    return <LoadingScreen />;
  }

  if (!questionLibrary) {
    return (
      <div className="max-w-2xl mx-auto">
        <Empty className="border-2">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageIcon />
            </EmptyMedia>
            <EmptyTitle>Question Bank Not Found</EmptyTitle>
            <EmptyDescription>
              The question bank you're looking for doesn't exist or you don't have
              access to it.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link to="/app/questions">
              <Button>
                <ArrowLeftIcon className="mr-2 h-4 w-4" />
                Back to Question Banks
              </Button>
            </Link>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Link to="/app/questions">
            <Button variant="ghost" size="sm" className="-ml-3 mb-2">
              <ArrowLeftIcon className="size-4" />
              Back
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-medium tracking-tight">
                  {questionLibrary.title}
                </h1>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleEditBank}
                >
                  <PencilIcon className="h-4 w-4" />
                </Button>
              </div>
              {questionLibrary.description && (
                <p className="mt-1 text-muted-foreground">
                  {questionLibrary.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {questions && questions.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <SparkleIcon size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem onClick={handleGenerateMore}>
                      <SparkleIcon className="mr-2" size={16} />
                      Generate More Questions
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleTranslateAll}>
                      <TranslateIcon className="mr-2" size={16} />
                      Translate All
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <DialogAddQuestion
                referenceId={id as Id<"questionLibrary">}
                order={(questions?.length || 0) + 1}
                triggerButton={
                  <Button>
                    Add Question
                  </Button>
                }
                onSuccessCreateQuestion={(questionId) => {
                  toast.success("Question added successfully");
                  navigate({
                    to: "/app/questions/details",
                    search: { questionId, bankId: id },
                  });
                }}
              />
            </div>
          </div>
        </div>

        {/* Questions List */}
        {questions.length === 0 ? (
          <Empty className="border-2">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PackageIcon />
              </EmptyMedia>
              <EmptyTitle>No questions yet</EmptyTitle>
              <EmptyDescription>
                Start building your question bank by adding your first question.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <DialogAddQuestion
                referenceId={id as Id<"questionLibrary">}
                order={1}
                triggerButton={
                  <Button>
                    Add First Question
                  </Button>
                }
                onSuccessCreateQuestion={(questionId) => {
                  toast.success("Question added successfully");
                  navigate({
                    to: "/app/questions/details",
                    search: { questionId, bankId: id },
                  });
                }}
              />
            </EmptyContent>
          </Empty>
        ) : (
          <div className="flex flex-col gap-4">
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
                      search: { questionId: question._id, bankId: id },
                    })
                  }
                  onMoveUp={handleMoveQuestionUp}
                  onMoveDown={handleMoveQuestionDown}
                  menus={createMenuActions(question)}
                  isDeleting={deletingQuestionId === question._id}
                  hoverText="Click to edit"
                  questionTextClamp={false}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Question Bank</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                placeholder="e.g., Mathematics Quiz Bank"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description (Optional)</Label>
              <Textarea
                id="edit-description"
                placeholder="Add a description for your question bank..."
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                disabled={isUpdating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateBank}
                disabled={isUpdating || !editTitle.trim()}
              >
                {isUpdating ? "Updating..." : "Update"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Translate Dialog */}
      <DialogTranslateQuestion
        open={translateDialogOpen}
        onOpenChange={setTranslateDialogOpen}
        questionIds={selectedQuestionIds}
        questions={
          selectedQuestionIds.length <= 3
            ? questions?.filter((q) => selectedQuestionIds.includes(q._id))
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
            ? questions?.filter((q) => selectedQuestionIds.includes(q._id))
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
          question={questions?.find((q) => q._id === selectedQuestionId)}
          onSuccess={() => {
            // Questions will be automatically updated via Convex reactivity
          }}
        />
      )}

      {/* Generate More Questions Dialog */}
      <DialogGenerateMoreQuestions
        open={generateMoreDialogOpen}
        onOpenChange={setGenerateMoreDialogOpen}
        questionLibraryId={id as Id<"questionLibrary">}
        onSuccess={() => {
          // Questions will be automatically updated via Convex reactivity
        }}
      />
    </>
  );
}
