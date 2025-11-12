import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { DotsThreeVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsThreeVertical";
import { CursorIcon } from "@phosphor-icons/react/dist/csr/Cursor";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import DialogAddQuestion from "@/components/shared/dialog-add-question";
import LayoutTransition from "@/components/layout/layout-transition";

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
  const changeQuestionOrder = useMutation(api.organizer.question.changeOrder);

  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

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
    if (!confirm("Are you sure you want to delete this question?")) return;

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

  const handleMoveQuestionUp = (currentIndex: number) => {
    if (currentIndex === 0 || !questions) return;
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
    if (!questions || currentIndex === questions.length - 1) return;
    const currentQuestion = questions[currentIndex];
    const nextQuestion = questions[currentIndex + 1];
    changeQuestionOrder({
      questionIds: [
        { questionId: nextQuestion._id, order: nextQuestion.order - 1 },
        { questionId: currentQuestion._id, order: nextQuestion.order },
      ],
    });
  };

  // const extractTextFromHtml = (htmlString: string) => {
  //   const div = document.createElement("div");
  //   div.innerHTML = htmlString;
  //   return div.textContent || div.innerText || "";
  // };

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
            <DialogAddQuestion
              referenceId={id as Id<"questionLibrary">}
              order={(questions?.length || 0) + 1}
              triggerButton={
                <Button>
                  <PlusIcon className="mr-2 h-4 w-4" />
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
                  <Button size="lg">
                    <PlusIcon className="mr-2 h-4 w-4" />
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
              {questions.map((question, index) => {
                // const questionText = extractTextFromHtml(question.question);

                return (
                  <motion.div
                    key={question._id}
                    layout
                    exit={{ opacity: 0, y: -10 }}
                    transition={{
                      layout: { duration: 0.3, ease: "easeInOut" },
                      opacity: { duration: 0.2 },
                      y: { duration: 0.2 },
                    }}
                    onClick={() =>
                      navigate({
                        to: "/app/questions/details",
                        search: { questionId: question._id, bankId: id },
                      })
                    }
                    className="p-4 rounded-xs group border cursor-default active:opacity-70 transition-opacity text-start"
                  >
                    {/* Question Header */}
                    <div className="flex flex-row gap-2 items-center justify-between">
                      <Button variant="secondary" size="xs" rounded={false}>
                        Question {question.order}
                      </Button>
                      <div className="flex flex-row gap-2 items-center justify-end">
                        <Badge
                          variant="secondary"
                          className="opacity-0 mr-2 group-hover:opacity-100 transition-opacity duration-100"
                        >
                          <CursorIcon size={16} /> Click to edit
                        </Badge>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveQuestionUp(index);
                          }}
                          variant="secondary"
                          size="icon-xs"
                          rounded={false}
                          className={cn(
                            "opacity-0 group-hover:opacity-100 transition-opacity duration-100",
                            index === 0 && "hidden"
                          )}
                          disabled={index === 0}
                        >
                          <ArrowUpIcon />
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveQuestionDown(index);
                          }}
                          variant="secondary"
                          size="icon-xs"
                          rounded={false}
                          className={cn(
                            "opacity-0 group-hover:opacity-100 transition-opacity duration-100",
                            index === questions.length - 1 && "hidden"
                          )}
                          disabled={index === questions.length - 1}
                        >
                          <ArrowDownIcon />
                        </Button>
                        <DropdownMenu modal={false}>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon-xs"
                              variant="ghost"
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
                                navigate({
                                  to: "/app/questions/details",
                                  search: { questionId: question._id, bankId: id },
                                });
                              }}
                            >
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteQuestion(question._id);
                              }}
                              disabled={deletingQuestionId === question._id}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
              })}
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
    </>
  );
}
