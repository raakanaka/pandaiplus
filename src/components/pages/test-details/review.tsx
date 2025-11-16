import { useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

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

  const handleQuickScore = (percentage: number) => {
    if (!currentQuestion) return;
    const maxScore = currentQuestion.question.pointValue || 1;
    const score = (maxScore * percentage) / 100;
    setLocalScore(score.toString());
  };

  const handleCloseDialog = () => {
    setSelectedParticipantId(null);
    setCurrentQuestionIndex(0);
  };

  if (!results) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-medium tracking-tight">
          Review Submissions
        </h2>
        <Card className="bg-secondary border-none">
          <CardContent className="py-8">
            <p className="text-sm text-muted-foreground text-center">
              Loading...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <h2 className="text-2xl font-medium tracking-tight">
        Review Submissions
      </h2>

      {/* Stats Overview */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-secondary border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Submissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{results.length}</div>
          </CardContent>
        </Card>
        <Card className="bg-secondary border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {results.filter((r) => r.isCompleted).length}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {results.length > 0
                ? Math.round(
                    results.reduce((sum, r) => sum + r.percentage, 0) /
                      results.length
                  )
                : 0}
              %
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Participants Table */}
      <Card>
        <CardHeader>
          <CardTitle>Participant Submissions</CardTitle>
          <CardDescription>
            Review and grade participant submissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Participant</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <p className="text-sm text-muted-foreground">
                      No submissions yet
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                results.map((result) => {
                  const initials =
                    result.participantName
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase() || "?";

                  return (
                    <TableRow key={result.participantId}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarImage src={result.participantImage} />
                            <AvatarFallback className="text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-sm">
                              {result.participantName || "Anonymous"}
                            </div>
                            {result.completedAt && (
                              <div className="text-xs text-muted-foreground">
                                Submitted{" "}
                                {new Date(
                                  result.completedAt
                                ).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {result.isCompleted ? (
                          <Badge variant="success">Completed</Badge>
                        ) : (
                          <Badge variant="secondary">In Progress</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {result.completedSectionsCount} /{" "}
                          {result.attempts.length} sections
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-medium">
                          {result.totalScore} / {result.maxPossibleScore}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {result.percentage}%
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!result.isCompleted}
                          onClick={() =>
                            setSelectedParticipantId(result.participantId)
                          }
                        >
                          <FileTextIcon className="size-4" />
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog
        open={!!selectedParticipantId}
        onOpenChange={(open) => !open && handleCloseDialog()}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Review Submission - {submission?.participant.name}
            </DialogTitle>
            <DialogDescription>
              Question {currentQuestionIndex + 1} of {allQuestions.length}
            </DialogDescription>
          </DialogHeader>

          {currentQuestion && (
            <div className="space-y-6 mt-4">
              {/* Question Navigation */}
              <div className="flex items-center justify-between pb-4 border-b">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentQuestionIndex(
                      Math.max(0, currentQuestionIndex - 1)
                    )
                  }
                  disabled={currentQuestionIndex === 0}
                >
                  <CaretLeftIcon className="size-4" />
                  Previous
                </Button>

                <div className="text-sm text-muted-foreground">
                  {currentQuestionIndex + 1} / {allQuestions.length}
                </div>

                <Button
                  variant="outline"
                  size="sm"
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
                  Next
                  <CaretRightIcon className="size-4" />
                </Button>
              </div>

              {/* Question Display */}
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-muted-foreground mb-2">
                    Question ({currentQuestion.question.pointValue || 1} points)
                  </div>
                  <div
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: currentQuestion.question.question,
                    }}
                  />
                </div>

                {/* Show correct answer for MC */}
                {currentQuestion.question.type === "multiple-choice" &&
                  currentQuestion.question.options && (
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <div className="text-xs font-medium text-muted-foreground mb-2">
                        Correct Answer(s):
                      </div>
                      <div className="space-y-1">
                        {currentQuestion.question.options
                          .filter((opt) => opt.isCorrect)
                          .map((opt) => (
                            <div
                              key={opt.id}
                              className="flex items-center gap-2 text-sm"
                            >
                              <CheckIcon className="size-3 text-green-600" />
                              <div
                                dangerouslySetInnerHTML={{ __html: opt.text }}
                              />
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
              </div>

              {/* Participant's Answer */}
              <div className="space-y-3">
                <div className="text-xs font-medium text-muted-foreground">
                  Participant's Answer:
                </div>

                {currentQuestion.answer ? (
                  <div className="border rounded-lg p-4 bg-muted/20">
                    {/* Multiple Choice Answer */}
                    {currentQuestion.question.type === "multiple-choice" &&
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
                                  className="flex items-center gap-2 text-sm"
                                >
                                  {isCorrect ? (
                                    <CheckIcon className="size-4 text-green-600" />
                                  ) : (
                                    <XIcon className="size-4 text-red-600" />
                                  )}
                                  <div
                                    dangerouslySetInnerHTML={{
                                      __html: option.text,
                                    }}
                                  />
                                </div>
                              );
                            }
                          )}
                        </div>
                      )}

                    {/* Text Answer */}
                    {(currentQuestion.question.type === "text-field" ||
                      currentQuestion.question.type === "fill-the-blank") &&
                      currentQuestion.answer.answerText && (
                        <div className="prose prose-sm max-w-none">
                          {currentQuestion.answer.answerText}
                        </div>
                      )}

                    {/* Auto-graded indicator */}
                    {currentQuestion.grade?.autoScore !== undefined && (
                      <div className="mt-3 pt-3 border-t">
                        <Badge
                          variant={
                            currentQuestion.grade.finalScore ===
                            currentQuestion.grade.maxScore
                              ? "success"
                              : "destructive"
                          }
                        >
                          {currentQuestion.grade.finalScore ===
                          currentQuestion.grade.maxScore
                            ? "Correct"
                            : "Incorrect"}
                        </Badge>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground italic">
                    No answer provided
                  </div>
                )}
              </div>

              {/* Grading Section */}
              <div className="space-y-4 pt-4 border-t">
                <div className="text-sm font-medium">Grade This Answer</div>

                {/* Quick Score Buttons */}
                <div className="flex gap-2">
                  {[0, 25, 50, 75, 100].map((percentage) => (
                    <Button
                      key={percentage}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickScore(percentage)}
                    >
                      {percentage}%
                    </Button>
                  ))}
                </div>

                {/* Manual Score Input */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="score">
                      Score (max: {currentQuestion.question.pointValue || 1})
                    </Label>
                    <Input
                      id="score"
                      type="number"
                      value={localScore}
                      onChange={(e) => setLocalScore(e.target.value)}
                      max={currentQuestion.question.pointValue || 1}
                      min={0}
                      step={0.5}
                    />
                  </div>
                </div>

                {/* Feedback */}
                <div className="space-y-2">
                  <Label htmlFor="feedback">Feedback (Optional)</Label>
                  <Textarea
                    id="feedback"
                    value={localFeedback}
                    onChange={(e) => setLocalFeedback(e.target.value)}
                    placeholder="Add comments or feedback for the participant..."
                    rows={3}
                  />
                </div>

                {/* Save Button */}
                <div className="flex gap-2">
                  <Button onClick={handleGradeSubmit} className="flex-1">
                    Save & Next
                  </Button>
                  <Button variant="outline" onClick={handleCloseDialog}>
                    Close
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
