import { useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  FillInTheBlankPreview,
  FillInTheBlankReviewDisplay,
} from "@/components/shared/fill-in-the-blank-display";
import { AudioPlayer } from "@/components/ui/audio-player";

export default function ReviewPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });

  const [selectedParticipantId, setSelectedParticipantId] =
    useState<Id<"users"> | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const results = useQuery(api.organizer.testResult.getResultsWithScores, {
    testId: testId as Id<"test">,
  });

  // Fetch participant submission when selected
  const submission = useQuery(
    api.organizer.grading.getParticipantSubmission,
    selectedParticipantId
      ? { testId: testId as Id<"test">, participantId: selectedParticipantId }
      : "skip"
  );

  // Grading mutation
  const gradeAnswer = useMutation(api.organizer.grading.gradeAnswer);

  // Local state for score and feedback
  const [localScore, setLocalScore] = useState("");
  const [localFeedback, setLocalFeedback] = useState("");

  // Get all questions across all sections
  const allQuestions = submission
    ? submission.sections.flatMap((section) => section.questions)
    : [];

  const currentQuestion = allQuestions[currentQuestionIndex];

  // Update local state when question changes
  useEffect(() => {
    if (currentQuestion) {
      setLocalScore(
        currentQuestion.grade?.manualScore?.toString() ||
          currentQuestion.grade?.finalScore?.toString() ||
          ""
      );
      setLocalFeedback(currentQuestion.grade?.feedback || "");
    }
  }, [currentQuestion]);

  const handleGradeSubmit = async () => {
    if (!currentQuestion?.answer?._id) {
      toast.error("No answer to grade");
      return;
    }

    const score = parseFloat(localScore);
    if (isNaN(score)) {
      toast.error("Please enter a valid score");
      return;
    }

    try {
      await gradeAnswer({
        testAttemptAnswerId: currentQuestion.answer._id,
        manualScore: score,
        feedback: localFeedback || undefined,
      });
      toast.success("Grade saved successfully");

      // Move to next question if available
      if (currentQuestionIndex < allQuestions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      }
    } catch (error) {
      toast.error("Failed to save grade");
      console.error(error);
    }
  };


  const handleCloseDialog = () => {
    setSelectedParticipantId(null);
    setCurrentQuestionIndex(0);
  };

  if (!results) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground text-sm">
          Loading...
        </div>
      </div>
    );
  }

  const completedCount = results.filter((r) => r.isCompleted).length;
  const avgScore = results.length > 0
    ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <UsersIcon className="size-4 text-primary" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Submissions</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">{results.length}</div>
          <p className="text-xs text-muted-foreground mt-1">Total received</p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircleIcon className="size-4 text-emerald-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Completed</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">{completedCount}</div>
          <p className="text-xs text-muted-foreground mt-1">Ready for review</p>
        </div>

        <div className="p-4 rounded-2xl border bg-card col-span-2 sm:col-span-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <TrophyIcon className="size-4 text-amber-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Avg Score</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">{avgScore}%</div>
          <p className="text-xs text-muted-foreground mt-1">Overall average</p>
        </div>
      </div>

      {/* Participants Table */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="text-sm font-medium">Submissions</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Review and grade participant submissions
          </p>
        </div>

        {results.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">
            No submissions yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4 min-w-[180px]">Participant</TableHead>
                  <TableHead className="text-center hidden sm:table-cell">Status</TableHead>
                  <TableHead className="text-center hidden sm:table-cell">Progress</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => {
                  const initials =
                    result.participantName
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase() || "?";

                  return (
                    <TableRow key={result.participantId} className="group">
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-7 shrink-0">
                            <AvatarImage src={result.participantImage} />
                            <AvatarFallback className="text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">
                              {result.participantName || "Anonymous"}
                            </div>
                            <div className="text-xs text-muted-foreground sm:hidden">
                              {result.isCompleted ? "Done" : "In Progress"} · {result.completedSectionsCount}/{result.attempts.length}
                            </div>
                            {result.completedAt && (
                              <div className="text-xs text-muted-foreground hidden sm:block">
                                {new Date(result.completedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell">
                        <Badge
                          variant={result.isCompleted ? "success" : "secondary"}
                          className="text-xs"
                        >
                          {result.isCompleted ? "Done" : "In Progress"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell">
                        <span className="text-sm tabular-nums">
                          {result.completedSectionsCount}/{result.attempts.length}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="text-sm font-medium tabular-nums">
                          {result.totalScore}/{result.maxPossibleScore}
                        </div>
                        <div className="text-xs text-muted-foreground tabular-nums">
                          {result.percentage}%
                        </div>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!result.isCompleted}
                          onClick={() =>
                            setSelectedParticipantId(result.participantId)
                          }
                          className="h-8 text-xs"
                        >
                          <FileTextIcon className="size-4" />
                          <span className="hidden sm:inline">Review</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Review Dialog */}
      <Dialog
        open={!!selectedParticipantId}
        onOpenChange={(open) => !open && handleCloseDialog()}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] sm:max-h-[90vh] h-[100dvh] sm:h-auto p-0 flex flex-col gap-0 rounded-none sm:rounded-2xl">
          <DialogHeader className="px-4 sm:px-5 py-3 sm:py-4 border-b border shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <DialogTitle className="text-sm sm:text-base font-medium">Review Submission</DialogTitle>
                {submission?.participant.name && (
                  <div className="flex items-center gap-2">
                    <Avatar className="size-5">
                      <AvatarImage src={submission.participant.image} />
                      <AvatarFallback className="text-[10px]">
                        {submission.participant.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground truncate">
                      {submission.participant.name}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 bg-muted/50 px-1.5 py-1 rounded-lg shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-md"
                  onClick={() =>
                    setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))
                  }
                  disabled={currentQuestionIndex === 0}
                >
                  <CaretLeftIcon className="size-4" />
                </Button>

                <span className="text-xs text-muted-foreground font-medium min-w-[60px] sm:min-w-[90px] text-center tabular-nums">
                  {currentQuestionIndex + 1} / {allQuestions.length}
                </span>

                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-md"
                  onClick={() =>
                    setCurrentQuestionIndex(
                      Math.min(
                        allQuestions.length - 1,
                        currentQuestionIndex + 1
                      )
                    )
                  }
                  disabled={currentQuestionIndex === allQuestions.length - 1}
                >
                  <CaretRightIcon className="size-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          {currentQuestion && (
            <>
              <div className="flex-1 overflow-y-auto">
                <div className="p-4 sm:p-5 space-y-4 sm:space-y-6">
                  {/* Question Section */}
                  <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Question
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {currentQuestion.question.pointValue || 1} pts
                      </Badge>
                    </div>

                    {/* Question content - different display for fill-in-the-blank */}
                    {currentQuestion.question.type === "fill-the-blank" ? (
                      <div className="text-sm">
                        <FillInTheBlankPreview
                          questionText={currentQuestion.question.question}
                          options={currentQuestion.question.options || []}
                          showAnswers={true}
                        />
                      </div>
                    ) : (
                      <div
                        className="custom-prose max-w-none text-sm"
                        dangerouslySetInnerHTML={{
                          __html: currentQuestion.question.question,
                        }}
                      />
                    )}

                    {/* Correct Answer for MC */}
                    {currentQuestion.question.type === "multiple-choice" &&
                      currentQuestion.question.options && (
                        <div className="pt-3 border-t border">
                          <span className="text-xs font-medium text-muted-foreground">
                            Correct Answer:
                          </span>
                          <div className="space-y-1.5 mt-2">
                            {currentQuestion.question.options
                              .filter((opt) => opt.isCorrect)
                              .map((opt) => (
                                <div
                                  key={opt.id}
                                  className="flex items-center gap-2 text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 p-2 rounded-lg"
                                >
                                  <CheckIcon className="size-3.5" />
                                  <div
                                    dangerouslySetInnerHTML={{
                                      __html: opt.text,
                                    }}
                                  />
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                  </div>

                  {/* Participant's Answer */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Participant&apos;s Answer
                      </span>
                      {currentQuestion.grade?.autoScore !== undefined && (
                        <Badge
                          variant={
                            currentQuestion.grade.finalScore ===
                            currentQuestion.grade.maxScore
                              ? "success"
                              : "destructive"
                          }
                          className="text-xs"
                        >
                          {currentQuestion.grade.finalScore ===
                          currentQuestion.grade.maxScore
                            ? "Correct"
                            : "Incorrect"}
                        </Badge>
                      )}
                    </div>

                    {currentQuestion.answer ? (
                      <div className="text-sm">
                        {/* Multiple Choice Answer */}
                        {currentQuestion.question.type ===
                          "multiple-choice" &&
                          currentQuestion.answer.answerOptions &&
                          currentQuestion.question.options && (
                            <div className="space-y-2">
                              {currentQuestion.answer.answerOptions.map(
                                (optionId) => {
                                  const option =
                                    currentQuestion.question.options?.find(
                                      (o) => o.id === optionId
                                    );
                                  if (!option) return null;

                                  const isCorrect = option.isCorrect;

                                  return (
                                    <div
                                      key={optionId}
                                      className={`flex items-center gap-3 p-3 rounded-xl border ${
                                        isCorrect
                                          ? "bg-emerald-500/10 border-emerald-500/20"
                                          : "bg-red-500/10 border-red-500/20"
                                      }`}
                                    >
                                      {isCorrect ? (
                                        <CheckIcon className="size-4 text-emerald-600 shrink-0" />
                                      ) : (
                                        <XIcon className="size-4 text-red-600 shrink-0" />
                                      )}
                                      <div
                                        dangerouslySetInnerHTML={{
                                          __html: option.text,
                                        }}
                                        className="text-sm"
                                      />
                                    </div>
                                  );
                                }
                              )}
                            </div>
                          )}

                        {/* Text Answer */}
                        {currentQuestion.question.type === "text-field" &&
                          currentQuestion.answer.answerText && (
                            <div className="p-3 rounded-xl border bg-muted/30">
                              {currentQuestion.answer.answerText}
                            </div>
                          )}

                        {/* Fill in the Blank Answer */}
                        {currentQuestion.question.type === "fill-the-blank" &&
                          currentQuestion.question.options && (
                            <div className="p-3 rounded-xl border bg-muted/30">
                              <FillInTheBlankReviewDisplay
                                questionText={currentQuestion.question.question}
                                options={currentQuestion.question.options}
                                answers={(() => {
                                  try {
                                    return currentQuestion.answer?.answerText
                                      ? JSON.parse(currentQuestion.answer.answerText)
                                      : {};
                                  } catch {
                                    return {};
                                  }
                                })()}
                              />
                            </div>
                          )}

                        {/* Audio Response Answer */}
                        {currentQuestion.question.type === "audio-response" &&
                          currentQuestion.answer.answerMediaUrl && (
                            <div className="p-3 rounded-xl border bg-muted/30">
                              <AudioPlayer
                                src={currentQuestion.answer.answerMediaUrl}
                                durationMs={currentQuestion.answer.answerMediaMetadata?.durationMs}
                              />
                            </div>
                          )}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground italic p-3 rounded-xl border bg-muted/30">
                        No answer provided
                      </div>
                    )}
                  </div>

                  {/* Grading Section */}
                  <div className="rounded-xl border p-4 space-y-4">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Grading
                    </span>

                    {/* Score Input */}
                    <div className="space-y-2">
                      <Label htmlFor="score" className="text-xs">
                        Score (Max: {currentQuestion.question.pointValue || 1})
                      </Label>
                      <div className="flex flex-wrap gap-2 sm:gap-3 items-center">
                        <Input
                          id="score"
                          type="number"
                          value={localScore}
                          onChange={(e) => setLocalScore(e.target.value)}
                          max={currentQuestion.question.pointValue || 1}
                          min={0}
                          step={0.5}
                          className="font-mono h-9 w-20 sm:w-24 text-base"
                        />

                        {/* Quick Buttons */}
                        <div className="flex gap-1.5">
                          {[0, 0.5, 1].map((multiplier) => {
                            const max =
                              currentQuestion.question.pointValue || 1;
                            const val = max * multiplier;
                            return (
                              <Button
                                key={multiplier}
                                variant="outline"
                                size="sm"
                                onClick={() => setLocalScore(val.toString())}
                                className="h-9 text-xs rounded-lg px-2.5 sm:px-3"
                              >
                                {multiplier * 100}%
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Feedback Input */}
                    <div className="space-y-2">
                      <Label htmlFor="feedback" className="text-xs">
                        Feedback (optional)
                      </Label>
                      <Textarea
                        id="feedback"
                        value={localFeedback}
                        onChange={(e) => setLocalFeedback(e.target.value)}
                        placeholder="Enter feedback for the student..."
                        className="min-h-[100px] text-sm rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter className="px-4 sm:px-5 py-3 border-t border flex-row gap-2">
                <Button variant="outline" size="sm" onClick={handleCloseDialog} className="rounded-lg flex-1 sm:flex-none">
                  Close
                </Button>
                <Button size="sm" onClick={handleGradeSubmit} className="rounded-lg flex-1 sm:flex-none">
                  Save & Next
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
