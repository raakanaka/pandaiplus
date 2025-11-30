import {
  createFileRoute,
  useParams,
  useNavigate,
} from "@tanstack/react-router";
import LayoutTransition from "@/components/layout/layout-transition";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { SpinnerIcon } from "@phosphor-icons/react/dist/csr/Spinner";
import QuestionCard from "@/components/shared/question-card";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { toast } from "sonner";
import type { MenuAction } from "@/components/shared/question-card.types";
import { useMutation } from "convex/react";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { PlusCircleIcon } from "@phosphor-icons/react/dist/csr/PlusCircle";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import DialogTranslateQuestion from "@/components/shared/dialog-translate-question";
import DialogRegenerateOptions from "@/components/shared/dialog-regenerate-options";
import DialogAddOptions from "@/components/shared/dialog-add-options";
import DialogGenerateMoreQuestions from "@/components/shared/dialog-generate-more-questions";

export const Route = createFileRoute(
  "/(organizer)/app/questions/create/import/$threadId"
)({
  component: () => (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Generate Questions with AI | Evaly",
      },
      {
        name: "description",
        content: "AI-powered question generation from your content",
      },
    ],
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const { threadId } = useParams({
    from: "/(organizer)/app/questions/create/import/$threadId",
  });

  // Dialog state
  const [translateDialogOpen, setTranslateDialogOpen] = useState(false);
  const [regenerateDialogOpen, setRegenerateDialogOpen] = useState(false);
  const [addOptionsDialogOpen, setAddOptionsDialogOpen] = useState(false);
  const [generateMoreDialogOpen, setGenerateMoreDialogOpen] = useState(false);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Id<"question">[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<Id<"question"> | null>(null);

  // Fetch thread and questions from Convex
  const thread = useQuery(api.organizer.aiQuestions.getThread, {
    threadId: threadId as Id<"aiThreads">,
  });

  const questions = useQuery(api.organizer.aiQuestions.getThreadQuestions, {
    threadId: threadId as Id<"aiThreads">,
  });

  const library = useQuery(api.organizer.aiQuestions.getThreadLibrary, {
    threadId: threadId as Id<"aiThreads">,
  });

  // Check if generation is still in progress
  const isGenerating = thread?.status === "initializing" || thread?.status === "generating" || thread?.status === "refining";

  const handleQuestionClick = (questionId: Id<"question">) => {
    navigate({
      to: "/app/questions/details",
      search: {
        questionId: questionId,
        bankId: library?._id,
      },
    });
  };

  const handleFinish = () => {
    if (library?._id) {
      navigate({
        to: "/app/questions/$id",
        params: { id: library._id },
      });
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

  // Library-level batch AI action handlers
  const handleTranslateAll = () => {
    if (!questions || questions.length === 0) {
      toast.info("No questions to translate");
      return;
    }
    setSelectedQuestionIds(questions.map((q: any) => q._id));
    setTranslateDialogOpen(true);
  };

  const handleGenerateMore = () => {
    if (!questions || questions.length === 0) {
      toast.info("Need at least one question to analyze before generating more");
      return;
    }
    if (!library?._id) {
      toast.error("Question library not found");
      return;
    }
    setGenerateMoreDialogOpen(true);
  };

  // Helper function to create AI menu actions for a question
  const createAIActions = (question: any): MenuAction[] => [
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
    },
  ];

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-4">
        <Button
          variant={"ghost"}
          onClick={() => navigate({ to: "/app/questions/create" })}
        >
          <ArrowLeftIcon />
          Back
        </Button>

        {!isGenerating && questions && questions.length > 0 && (
          <div className="flex items-center gap-2">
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
            <Button
              variant={"default"}
              onClick={handleFinish}
            >
              Finish
            </Button>
          </div>
        )}
      </div>

      {thread?.status === "failed" && (
        <div className="max-w-screen-md mx-auto mb-6 p-4 border border-red-500 rounded-md">
          <p className="text-red-500">Failed to generate questions. Error: {thread.error || "Unknown error"}</p>
        </div>
      )}

      <div className="mt-6 max-w-screen-md mx-auto space-y-6">
        {/* Show shimmer loading state when generating */}
        {isGenerating && (
          <div className="mb-8 mt-20">
            <div className="flex items-center gap-3 mb-4">
              <SpinnerIcon className="animate-spin text-primary w-5 h-5" />
              <TextShimmer className="text-lg font-semibold">
                AI is generating your questions...
              </TextShimmer>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
             {library?.title && library.title !== "Generating..." && (
                <p className="mt-4 font-medium text-foreground">Topic: {library.title}</p>
              )}
              {thread?.progress && thread.progress > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Progress</span>
                    <span>{Math.round(thread.progress)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${thread.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Show completed questions */}
        {!isGenerating && questions && questions.length > 0 ? (
          <>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">{library?.title || "Generated Questions"}</h2>
              <p className="text-sm text-muted-foreground mt-1">{library?.description}</p>
            </div>
            {questions.map((question: any, index: number) => (
              <QuestionCard
                key={question._id}
                index={index}
                totalQuestions={questions.length}
                question={question}
                onCardClick={() => handleQuestionClick(question._id)}
                menus={createAIActions(question)}
              />
            ))}
          </>
        ) : !isGenerating && (!questions || questions.length === 0) ? (
          <div className="text-center text-muted-foreground py-12">
            No questions generated yet.
          </div>
        ) : null}
      </div>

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

      {/* Generate More Questions Dialog */}
      {library?._id && (
        <DialogGenerateMoreQuestions
          open={generateMoreDialogOpen}
          onOpenChange={setGenerateMoreDialogOpen}
          questionLibraryId={library._id}
          onSuccess={() => {
            // Questions will be automatically updated via Convex reactivity
          }}
        />
      )}
    </div>
  );
}
