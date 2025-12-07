import { useState } from "react";
import { useParams, Link } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";

// Use Convex generated types
type Submission = NonNullable<typeof api.organizer.grading.getParticipantSubmission._returnType>;
type QuestionItem = Submission["sections"][number]["questions"][number];
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { HourglassIcon } from "@phosphor-icons/react/dist/csr/Hourglass";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { FileIcon } from "@phosphor-icons/react/dist/csr/File";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AudioPlayer } from "@/components/ui/audio-player";
import { VideoPlayer } from "@/components/ui/video-player";
import { TextShimmer } from "@/components/ui/text-shimmer";
import {
  FillInTheBlankPreview,
  FillInTheBlankReviewDisplay,
} from "@/components/shared/fill-in-the-blank-display";
import { RichContentRenderer } from "@/components/shared/rich-content-renderer";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Format score for display - remove unnecessary decimals
const formatScore = (score: number | undefined | null): string => {
  if (score === undefined || score === null) return "-";
  if (Number.isInteger(score)) return score.toString();
  return score.toFixed(2).replace(/\.?0+$/, ""); // Remove trailing zeros
};

export default function ParticipantDetailPage() {
  const { testId, participantId } = useParams({
    from: "/(organizer)/app/tests/$testId/results/$participantId",
  });

  const submission = useQuery(api.organizer.grading.getParticipantSubmission, {
    testId: testId as Id<"test">,
    participantId: participantId as Id<"users">,
  });

  // Get all questions across all sections
  const allQuestions = submission
    ? submission.sections.flatMap((section, sectionIdx) =>
        section.questions.map((q, qIdx) => ({
          ...q,
          sectionTitle: section.section.title,
          sectionIndex: sectionIdx,
          questionIndex: qIdx,
        }))
      )
    : [];

  // Calculate stats
  const stats = allQuestions.reduce(
    (acc, q) => {
      acc.total += 1;
      acc.maxScore += q.question.pointValue || 1;

      if (q.grade) {
        acc.earnedScore += q.grade.finalScore || 0;
        if (q.grade.needsReview) {
          acc.needsReview += 1;
        } else if (q.grade.finalScore === q.grade.maxScore) {
          acc.correct += 1;
        } else if (q.grade.finalScore === 0) {
          acc.wrong += 1;
        } else {
          acc.partial += 1;
        }
      } else if (!q.answer) {
        acc.unanswered += 1;
      }

      return acc;
    },
    {
      total: 0,
      correct: 0,
      wrong: 0,
      partial: 0,
      needsReview: 0,
      unanswered: 0,
      earnedScore: 0,
      maxScore: 0,
    }
  );

  if (!submission) {
    return (
      <div className="space-y-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/app/tests/$testId/results" params={{ testId }}>
                  Results
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <TextShimmer>Loading...</TextShimmer>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    );
  }

  const percentage =
    stats.maxScore > 0
      ? Math.round((stats.earnedScore / stats.maxScore) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/app/tests/$testId/results" params={{ testId }}>
                Results
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              {submission.participant.name || "Unknown"}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-center gap-3">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={submission.participant.image} />
          <AvatarFallback>
            {submission.participant.name?.charAt(0).toUpperCase() || "?"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold truncate">
            {submission.participant.name || "Unknown"}
          </h1>
          <p className="text-sm text-muted-foreground truncate">
            {submission.participant.email}
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl border bg-card">
          <div className="text-2xl font-semibold tracking-tight tabular-nums">
            {percentage}%
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {formatScore(stats.earnedScore)}/{formatScore(stats.maxScore)} points
          </p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="text-2xl font-semibold tracking-tight text-emerald-600 tabular-nums">
            {stats.correct}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Correct</p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="text-2xl font-semibold tracking-tight text-red-600 tabular-nums">
            {stats.wrong}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Incorrect</p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="text-2xl font-semibold tracking-tight text-amber-600 tabular-nums">
            {stats.needsReview}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Needs Review</p>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {submission.sections.map((section, sectionIdx) => (
          <div
            key={section.section._id}
            className="rounded-2xl border bg-card overflow-hidden"
          >
            {/* Section Header */}
            <div className="px-4 py-3 border-b bg-muted/30">
              <h2 className="text-sm font-medium">{section.section.title}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {section.questions.length} question
                {section.questions.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Questions */}
            <div className="divide-y">
              {section.questions.map((item, qIdx) => (
                <QuestionItem
                  key={item.question._id}
                  item={item}
                  questionNumber={
                    submission.sections
                      .slice(0, sectionIdx)
                      .reduce((acc, s) => acc + s.questions.length, 0) +
                    qIdx +
                    1
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuestionItem({
  item,
  questionNumber,
}: {
  item: QuestionItem;
  questionNumber: number;
}) {
  const { question, answer, grade } = item;
  const [isGrading, setIsGrading] = useState(false);
  const [score, setScore] = useState(
    grade?.manualScore?.toString() || grade?.finalScore?.toString() || ""
  );
  const [feedback, setFeedback] = useState(grade?.feedback || "");
  const [isSaving, setIsSaving] = useState(false);

  const gradeAnswer = useMutation(api.organizer.grading.gradeAnswer);

  const maxScore = question.pointValue || 1;
  // Questions that require manual grading (no auto-score possible)
  const requiresManualGrading =
    question.type === "text-field" ||
    question.type === "audio-response" ||
    question.type === "file-upload" ||
    question.type === "video-response" ||
    question.type === "likert-scale" ||
    question.type === "slider-scale" ||
    grade?.needsReview;

  // Auto-graded questions can be overridden via dropdown menu
  const canOverrideGrade = answer && !requiresManualGrading;

  const handleSave = async () => {
    if (!answer?._id) {
      toast.error("No answer to grade");
      return;
    }

    const scoreNum = parseFloat(score);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > maxScore) {
      toast.error(`Score must be between 0 and ${maxScore}`);
      return;
    }

    setIsSaving(true);
    try {
      await gradeAnswer({
        testAttemptAnswerId: answer._id as Id<"testAttemptAnswer">,
        manualScore: scoreNum,
        feedback: feedback || undefined,
      });
      toast.success("Grade saved");
      setIsGrading(false);
    } catch {
      toast.error("Failed to save grade");
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusBadge = () => {
    if (!answer) {
      return (
        <Badge variant="secondary" className="text-xs">
          Unanswered
        </Badge>
      );
    }
    if (grade?.needsReview) {
      return (
        <Badge
          variant="secondary"
          className="text-xs gap-1 bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
        >
          <HourglassIcon className="size-3" weight="fill" />
          Needs Review
        </Badge>
      );
    }
    if (grade?.finalScore === grade?.maxScore) {
      return (
        <Badge variant="success" className="text-xs gap-1">
          <CheckIcon className="size-3" />
          Correct
        </Badge>
      );
    }
    if (grade?.finalScore === 0) {
      return (
        <Badge variant="destructive" className="text-xs gap-1">
          <XIcon className="size-3" />
          Incorrect
        </Badge>
      );
    }
    if ((grade?.finalScore || 0) > 0) {
      return (
        <Badge variant="secondary" className="text-xs">
          Partial ({formatScore(grade?.finalScore)}/{formatScore(grade?.maxScore)})
        </Badge>
      );
    }
    return null;
  };

  return (
    <div className="p-4 space-y-4">
      {/* Question Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 w-full">
          <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-md shrink-0">
            Q{questionNumber}
          </span>
          <div className="space-y-2 flex-1">
            {/* Question Text */}
            {question.type === "fill-the-blank" ? (
              <FillInTheBlankPreview
                questionText={question.question}
                options={(question.options || []).map((o) => ({
                  ...o,
                  isCorrect: o.isCorrect ?? false,
                }))}
                showAnswers={true}
              />
            ) : (
              <RichContentRenderer content={question.question} />
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {getStatusBadge()}
          <Badge variant="outline" className="text-xs tabular-nums">
            {formatScore(grade?.finalScore)}/{formatScore(question.pointValue || 1)}
          </Badge>

          {/* Actions dropdown for auto-graded questions */}
          {canOverrideGrade && !isGrading && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-xs" className="size-7">
                  <DotsThreeIcon className="size-4" weight="bold" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsGrading(true)}>
                  <PencilSimpleIcon className="size-4" />
                  {grade?.isOverridden ? "Edit Grade" : "Override Grade"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Answer Display */}
      <div className="ml-9 space-y-3">
        <span className="text-xs font-medium text-muted-foreground">
          Answer:
        </span>

        {!answer ? (
          <div className="text-sm text-muted-foreground italic p-3 rounded-xl border bg-muted/30">
            No answer provided
          </div>
        ) : (
          <>
            {/* Multiple Choice */}
            {question.type === "multiple-choice" &&
              answer.answerOptions &&
              question.options && (
                <div className="space-y-2">
                  {answer.answerOptions.map((optionId) => {
                    const option = question.options?.find(
                      (o) => o.id === optionId
                    );
                    if (!option) return null;

                    const isCorrect = option.isCorrect;

                    return (
                      <div
                        key={optionId}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl border",
                          isCorrect
                            ? "bg-emerald-500/10 border-emerald-500/20"
                            : "bg-red-500/10 border-red-500/20"
                        )}
                      >
                        {isCorrect ? (
                          <CheckIcon className="size-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XIcon className="size-4 text-red-600 shrink-0" />
                        )}
                        <RichContentRenderer
                          content={option.text}
                          simple
                          className="text-sm"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

            {/* Image Choice */}
            {question.type === "image-choice" &&
              answer.answerOptions &&
              question.options && (
                <div className="grid grid-cols-2 gap-3">
                  {answer.answerOptions.map((optionId, index) => {
                    const option = question.options?.find(
                      (o) => o.id === optionId
                    );
                    if (!option) return null;

                    const isCorrect = option.isCorrect;
                    const optionIndex = question.options?.findIndex(
                      (o) => o.id === optionId
                    ) ?? index;

                    return (
                      <div
                        key={optionId}
                        className={cn(
                          "relative flex flex-col rounded-xl border-2 p-2",
                          isCorrect
                            ? "bg-emerald-500/10 border-emerald-500/30"
                            : "bg-red-500/10 border-red-500/30"
                        )}
                      >
                        {/* Correct/Incorrect indicator */}
                        <div className={cn(
                          "absolute -top-2 -left-2 z-10 h-6 w-6 rounded-full flex items-center justify-center",
                          isCorrect ? "bg-emerald-500" : "bg-red-500"
                        )}>
                          {isCorrect ? (
                            <CheckIcon className="h-3.5 w-3.5 text-white" weight="bold" />
                          ) : (
                            <XIcon className="h-3.5 w-3.5 text-white" weight="bold" />
                          )}
                        </div>

                        {/* Option letter */}
                        <div className="absolute -top-2 -right-2 z-10 h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                          <span className="text-xs font-medium text-muted-foreground">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                        </div>

                        {/* Image */}
                        {option.mediaUrl && (
                          <div className="aspect-[4/3] w-full rounded-md overflow-hidden bg-muted/30">
                            <Image
                              src={option.mediaUrl}
                              alt={option.text || `Option ${String.fromCharCode(65 + optionIndex)}`}
                              width={200}
                              height={150}
                              fit="contain"
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}

                        {/* Caption */}
                        {option.text && (
                          <p className="mt-2 text-sm text-center text-muted-foreground line-clamp-2">
                            {option.text}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

            {/* Audio Choice */}
            {question.type === "audio-choice" &&
              answer.answerOptions &&
              question.options && (
                <div className="space-y-3">
                  {answer.answerOptions.map((optionId, index) => {
                    const option = question.options?.find(
                      (o) => o.id === optionId
                    );
                    if (!option) return null;

                    const isCorrect = option.isCorrect;
                    const optionIndex = question.options?.findIndex(
                      (o) => o.id === optionId
                    ) ?? index;

                    return (
                      <div
                        key={optionId}
                        className={cn(
                          "relative flex items-center gap-3 p-3 rounded-xl border-2",
                          isCorrect
                            ? "bg-emerald-500/10 border-emerald-500/30"
                            : "bg-red-500/10 border-red-500/30"
                        )}
                      >
                        {/* Correct/Incorrect indicator */}
                        <div className={cn(
                          "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                          isCorrect ? "bg-emerald-500" : "bg-red-500"
                        )}>
                          {isCorrect ? (
                            <CheckIcon className="h-4 w-4 text-white" weight="bold" />
                          ) : (
                            <XIcon className="h-4 w-4 text-white" weight="bold" />
                          )}
                        </div>

                        {/* Option letter badge */}
                        <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                          <span className="text-xs font-medium text-muted-foreground">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                        </div>

                        {/* Audio player and label */}
                        <div className="flex-1 flex flex-col gap-1 min-w-0">
                          {option.text && (
                            <span className="text-sm font-medium">{option.text}</span>
                          )}
                          {option.mediaUrl && (
                            <AudioPlayer
                              src={option.mediaUrl}
                              className="max-w-full"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            {/* Text Answer */}
            {question.type === "text-field" && answer.answerText && (
              <div className="p-3 rounded-xl border bg-muted/30 text-sm whitespace-pre-wrap">
                {answer.answerText}
              </div>
            )}

            {/* Fill in the Blank */}
            {question.type === "fill-the-blank" && question.options && (
              <div className="p-3 rounded-xl border bg-muted/30">
                <FillInTheBlankReviewDisplay
                  questionText={question.question}
                  options={question.options.map((o) => ({
                    ...o,
                    isCorrect: o.isCorrect ?? false,
                  }))}
                  answers={(() => {
                    try {
                      return answer.answerText
                        ? JSON.parse(answer.answerText)
                        : {};
                    } catch {
                      return {};
                    }
                  })()}
                />
              </div>
            )}

            {/* Audio Response */}
            {question.type === "audio-response" && answer.answerMediaUrl && (
              <div className="p-3 rounded-xl border bg-muted/30">
                <AudioPlayer
                  src={answer.answerMediaUrl}
                  durationMs={answer.answerMediaMetadata?.durationMs}
                />
              </div>
            )}

            {/* Video Response */}
            {question.type === "video-response" && answer.answerMediaUrl && (
              <div className="rounded-xl border bg-muted/30 overflow-hidden max-w-md">
                <VideoPlayer src={answer.answerMediaUrl} />
              </div>
            )}

            {/* File Upload */}
            {question.type === "file-upload" && answer.answerMediaUrl && (
              <div className="flex items-center gap-3 p-3 rounded-xl border bg-muted/30">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted shrink-0">
                  <FileIcon className="size-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {answer.answerMediaMetadata?.name || "Uploaded file"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {answer.answerMediaMetadata?.size
                      ? formatFileSize(answer.answerMediaMetadata.size)
                      : "Unknown size"}
                  </p>
                </div>
                <a
                  href={answer.answerMediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={answer.answerMediaMetadata?.name}
                  className="inline-flex items-center justify-center size-9 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                >
                  <DownloadIcon className="size-4" />
                </a>
              </div>
            )}

            {/* Likert Scale */}
            {question.type === "likert-scale" && answer.answerOptions && (
              <LikertScaleDisplay
                settings={question.settings}
                selectedValue={answer.answerOptions[0]}
              />
            )}

            {/* Slider Scale */}
            {question.type === "slider-scale" && answer.answerOptions && (
              <SliderScaleDisplay
                settings={question.settings}
                selectedValue={answer.answerOptions[0]}
              />
            )}

            {/* Ranking */}
            {question.type === "ranking" && answer.answerOptions && (
              <RankingResultDisplay
                options={question.options}
                answerOrder={answer.answerOptions}
              />
            )}
          </>
        )}

        {/* Feedback if exists and not grading */}
        {grade?.feedback && !isGrading && (
          <div className="p-3 rounded-xl border bg-amber-500/10 border-amber-500/20">
            <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Feedback:
            </span>
            <p className="text-sm mt-1">{grade.feedback}</p>
          </div>
        )}

        {/* Grading Section */}
        {answer && (requiresManualGrading || isGrading) && (
          <div className="pt-2">
            {!isGrading ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsGrading(true)}
                className="text-xs h-8"
              >
                <PencilSimpleIcon className="size-3.5 mr-1.5" />
                {grade?.isOverridden ? "Edit Grade" : "Grade"}
              </Button>
            ) : (
              <div className="p-3 rounded-xl border bg-muted/20 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-muted-foreground">
                    Score:
                  </span>
                  <Input
                    type="number"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    min={0}
                    max={maxScore}
                    step={0.5}
                    className="w-20 h-8 text-sm"
                  />
                  <span className="text-xs text-muted-foreground">
                    / {maxScore}
                  </span>
                  <div className="flex gap-1">
                    {[0, 0.5, 1].map((mult) => (
                      <Button
                        key={mult}
                        variant="ghost"
                        size="sm"
                        onClick={() => setScore((maxScore * mult).toString())}
                        className="h-7 px-2 text-xs"
                      >
                        {mult * 100}%
                      </Button>
                    ))}
                  </div>
                </div>
                <Textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Feedback (optional)"
                  className="min-h-[60px] text-sm"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="h-8 text-xs"
                  >
                    {isSaving ? "Saving..." : "Save"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsGrading(false);
                      setScore(
                        grade?.manualScore?.toString() ||
                          grade?.finalScore?.toString() ||
                          ""
                      );
                      setFeedback(grade?.feedback || "");
                    }}
                    className="h-8 text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Default Likert scale labels
const DEFAULT_LIKERT_LABELS: Record<number, string[]> = {
  3: ["Disagree", "Neutral", "Agree"],
  4: ["Strongly Disagree", "Disagree", "Agree", "Strongly Agree"],
  5: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
  7: ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"],
};

/**
 * Likert Scale Display for participant results
 */
function LikertScaleDisplay({
  settings,
  selectedValue,
}: {
  settings?: QuestionItem["question"]["settings"];
  selectedValue?: string;
}) {
  const scalePoints = settings?.likertScalePoints ?? 5;
  const labels = settings?.likertLabels || DEFAULT_LIKERT_LABELS[scalePoints] || [];
  const selectedIndex = selectedValue ? parseInt(selectedValue) : -1;

  return (
    <div className="flex flex-wrap gap-2">
      {labels.map((label, index) => {
        const isSelected = index === selectedIndex;
        return (
          <Button
            key={index}
            type="button"
            variant={isSelected ? "default" : "secondary"}
            size="sm"
            rounded
            className={cn(
              "pointer-events-none",
              !isSelected && "opacity-50"
            )}
          >
            {label}
          </Button>
        );
      })}
    </div>
  );
}

/**
 * Slider Scale Display for participant results
 */
function SliderScaleDisplay({
  settings,
  selectedValue,
}: {
  settings?: QuestionItem["question"]["settings"];
  selectedValue?: string;
}) {
  const min = settings?.sliderMin ?? 0;
  const max = settings?.sliderMax ?? 10;
  const step = settings?.sliderStep ?? 1;
  const minLabel = settings?.sliderMinLabel;
  const maxLabel = settings?.sliderMaxLabel;
  const value = selectedValue ? parseFloat(selectedValue) : undefined;

  return (
    <div className="space-y-2">
      <Slider
        value={value !== undefined ? [value] : [min]}
        min={min}
        max={max}
        step={step}
        disabled
        className="pointer-events-none"
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{minLabel || min}</span>
        <span className="text-sm font-semibold text-foreground">
          {value !== undefined ? (step < 1 ? value.toFixed(1) : value) : "No answer"}
        </span>
        <span>{maxLabel || max}</span>
      </div>
    </div>
  );
}

/**
 * Ranking Result Display for participant results
 * Shows the participant's ranking order with correct/incorrect indicators
 */
function RankingResultDisplay({
  options,
  answerOrder,
}: {
  options?: QuestionItem["question"]["options"];
  answerOrder: string[];
}) {
  if (!options || options.length === 0) {
    return <p className="text-sm text-muted-foreground italic">No options defined</p>;
  }

  // Create a map of option id to option data
  const optionMap = new Map(options.map(o => [o.id, o]));
  // The correct order is the order items appear in options array
  const correctOrder = options.map(o => o.id);

  return (
    <div className="space-y-2">
      {answerOrder.map((optionId, participantIndex) => {
        const option = optionMap.get(optionId);
        if (!option) return null;

        const correctIndex = correctOrder.indexOf(optionId);
        const isCorrectPosition = participantIndex === correctIndex;

        return (
          <div
            key={optionId}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl border",
              isCorrectPosition
                ? "bg-emerald-500/10 border-emerald-500/20"
                : "bg-red-500/10 border-red-500/20"
            )}
          >
            {/* Rank number badge */}
            <div className={cn(
              "flex items-center justify-center w-7 h-7 rounded-md text-sm font-semibold shrink-0",
              isCorrectPosition
                ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                : "bg-red-500/20 text-red-700 dark:text-red-400"
            )}>
              {participantIndex + 1}
            </div>

            {/* Correct/Incorrect indicator */}
            {isCorrectPosition ? (
              <CheckIcon className="size-4 text-emerald-600 shrink-0" />
            ) : (
              <XIcon className="size-4 text-red-600 shrink-0" />
            )}

            {/* Item text */}
            <span className="text-sm flex-1">{option.text}</span>

            {/* Expected position if wrong */}
            {!isCorrectPosition && (
              <span className="text-xs text-muted-foreground">
                Expected: #{correctIndex + 1}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
