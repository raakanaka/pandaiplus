import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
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

export const Route = createFileRoute("/(organizer)/app/questions/$id")({
  component: RouteComponent,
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

  const addQuestion = useMutation(api.organizer.questionLibrary.addQuestion);
  const deleteQuestion = useMutation(api.organizer.question.deleteById);

  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(
    null
  );

  const handleAddQuestion = async (type: any) => {
    try {
      const questionId = await addQuestion({
        questionLibraryId: id as Id<"questionLibrary">,
        type,
      });

      // Navigate to question editor
      navigate({
        to: "/app/questions/details",
        search: { questionId, bankId: id },
      });
    } catch (error) {
      console.error("Failed to add question:", error);
      alert("Failed to add question. Please try again.");
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm("Are you sure you want to delete this question?")) return;

    try {
      setDeletingQuestionId(questionId);
      await deleteQuestion({ id: questionId as Id<"question"> });
    } catch (error) {
      console.error("Failed to delete question:", error);
      alert("Failed to delete question. Please try again.");
    } finally {
      setDeletingQuestionId(null);
    }
  };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case "multiple-choice":
        return "Multiple Choice";
      case "yes-or-no":
        return "Yes/No";
      case "text-field":
        return "Text Field";
      case "file-upload":
        return "File Upload";
      case "fill-the-blank":
        return "Fill the Blank";
      case "audio-response":
        return "Audio Response";
      case "video-response":
        return "Video Response";
      case "dropdown":
        return "Dropdown";
      case "matching-pairs":
        return "Matching Pairs";
      case "slider-scale":
        return "Slider Scale";
      default:
        return type;
    }
  };

  const extractTextFromHtml = (htmlString: string) => {
    const div = document.createElement("div");
    div.innerHTML = htmlString;
    return div.textContent || div.innerText || "";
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
          <div>
            <h1 className="text-2xl font-medium tracking-tight">
              {questionLibrary.title}
            </h1>
            {questionLibrary.description && (
              <p className="mt-1 text-muted-foreground">
                {questionLibrary.description}
              </p>
            )}
          </div>
          <Button onClick={() => handleAddQuestion("multiple-choice")}>
            <PlusIcon className="mr-2 h-4 w-4" />
            Add Question
          </Button>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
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
              <Button onClick={() => handleAddQuestion("multiple-choice")}>
                <PlusIcon className="mr-2 h-4 w-4" />
                Add First Question
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          questions.map((question, index) => {
            const questionText = extractTextFromHtml(question.question);
            const preview =
              questionText.length > 120
                ? questionText.substring(0, 120) + "..."
                : questionText || "No question text";

            return (
              <Link
                key={question._id}
                to="/app/questions/details"
                search={{ questionId: question._id, bankId: id }}
              >
                <Card className="group hover:border-primary/30 cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-muted-foreground">
                            Q{index + 1}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {getQuestionTypeLabel(question.type)}
                          </Badge>
                        </div>
                        <h3 className="font-medium mb-1 truncate">
                          {questionText || "Untitled Question"}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {preview}
                        </p>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDeleteQuestion(question._id);
                          }}
                          disabled={deletingQuestionId === question._id}
                        >
                          <TrashIcon className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
