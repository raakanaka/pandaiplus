import type { Doc } from "../_generated/dataModel";

/**
 * Question types that always require manual review
 */
const MANUAL_REVIEW_TYPES = [
  "text-field",
  "file-upload",
  "audio-response",
  "video-response",
  "matching-pairs",  // Complex scoring, needs manual review for now
  "slider-scale",    // Subjective, needs manual review
  "likert-scale",    // Subjective, used for surveys/opinions
] as const;

/**
 * Helper function to normalize text for comparison
 * Trims whitespace and converts to lowercase
 */
function normalizeText(text: string): string {
  return text.trim().toLowerCase();
}

/**
 * Check if a question type requires manual review
 */
export function requiresManualReview(questionType: string): boolean {
  return MANUAL_REVIEW_TYPES.includes(questionType as any);
}

/**
 * Calculate if an answer is correct based on question type
 */
export function calculateIsCorrect(
  question: Doc<"question">,
  answer: Doc<"testAttemptAnswer">
): boolean {
  switch (question.type) {
    case "multiple-choice":
    case "yes-or-no":
    case "image-choice":
    case "audio-choice":
      if (question.options && answer.answerOptions) {
        // Get correct option IDs
        const correctOptionIds = question.options
          .filter((opt) => opt.isCorrect)
          .map((opt) => opt.id);

        // Check if answer matches exactly
        if (!question.allowMultipleAnswers) {
          // Single answer: exactly one correct option selected
          return (
            correctOptionIds.length === 1 &&
            answer.answerOptions.length === 1 &&
            correctOptionIds[0] === answer.answerOptions[0]
          );
        } else {
          // Multiple answers: all and only correct options selected
          return (
            correctOptionIds.length === answer.answerOptions.length &&
            correctOptionIds.every((id) => answer.answerOptions!.includes(id)) &&
            answer.answerOptions.every((id) => correctOptionIds.includes(id))
          );
        }
      }
      return false;

    case "fill-the-blank":
      // Fill in the blank: compare each blank answer (case-insensitive)
      if (question.options && answer.answerText) {
        try {
          const participantAnswers: Record<string, string> = JSON.parse(answer.answerText);

          // Check if all blanks are answered correctly
          return question.options.every((blank) => {
            const participantAnswer = participantAnswers[blank.id];
            if (!participantAnswer) return false;

            // Case-insensitive comparison
            return normalizeText(participantAnswer) === normalizeText(blank.text);
          });
        } catch {
          // Invalid JSON, consider incorrect
          return false;
        }
      }
      return false;

    case "ranking":
      // Ranking: check if participant order matches correct order
      if (question.options && answer.answerOptions) {
        const correctOrder = question.options.map((opt) => opt.id);
        const participantOrder = answer.answerOptions;

        // For exact match mode or when checking binary correct/incorrect
        if (correctOrder.length !== participantOrder.length) {
          return false;
        }

        return correctOrder.every((id, idx) => id === participantOrder[idx]);
      }
      return false;

    case "text-field":
    case "file-upload":
    case "audio-response":
    case "video-response":
    case "matching-pairs":
    case "slider-scale":
    case "likert-scale":
      // These require manual review
      return false;

    default:
      // Unknown question type, needs manual grading
      return false;
  }
}

/**
 * Calculate auto-graded score for a question
 * Returns undefined for questions that need manual review
 */
export function calculateAutoScore(
  question: Doc<"question">,
  answer: Doc<"testAttemptAnswer">,
  section: Doc<"testSection">
): {
  autoScore: number | undefined;
  maxScore: number;
  needsReview: boolean;
} {
  // Check if question type requires manual review
  if (requiresManualReview(question.type)) {
    const maxScore = section.scoringMode === "point-based" && question.pointValue
      ? question.pointValue
      : 1;

    return {
      autoScore: undefined, // No auto-score for manual review questions
      maxScore,
      needsReview: true,
    };
  }

  // Special handling for ranking with per-position scoring
  if (question.type === "ranking" && question.options && answer.answerOptions) {
    const scoringType = question.settings?.rankingScoringType || "exact";
    const maxScore = question.pointValue || 1; // Default pointValue is always 1

    if (scoringType === "per-position") {
      // Per-position: calculate partial credit
      const correctOrder = question.options.map((opt) => opt.id);
      const participantOrder = answer.answerOptions;

      let correctPositions = 0;
      const totalItems = correctOrder.length;

      correctOrder.forEach((id, idx) => {
        if (participantOrder[idx] === id) {
          correctPositions++;
        }
      });

      // Calculate proportional score (keep decimal precision)
      const earnedScore = (correctPositions / totalItems) * maxScore;

      return {
        autoScore: earnedScore,
        maxScore,
        needsReview: false,
      };
    }
    // For exact match, fall through to normal scoring logic
  }

  // Calculate if answer is correct
  const isCorrect = calculateIsCorrect(question, answer);

  // Determine scoring based on section mode
  const scoringMode = section.scoringMode || "percentage"; // Default to percentage

  if (scoringMode === "percentage") {
    // Percentage mode: each question worth 1 point
    return {
      autoScore: isCorrect ? 1 : 0,
      maxScore: 1,
      needsReview: false,
    };
  }

  if (scoringMode === "point-based") {
    // Point-based mode: use question's point value
    const maxScore = question.pointValue || 1;
    return {
      autoScore: isCorrect ? maxScore : 0,
      maxScore,
      needsReview: false,
    };
  }

  if (scoringMode === "weighted") {
    // Weighted mode (e.g. for CPNS TKP): Score is based on the pointValue of the selected options
    let autoScore = 0;
    let maxScore = 1;

    if (
      question.options &&
      answer.answerOptions &&
      (question.type === "multiple-choice" ||
        question.type === "image-choice" ||
        question.type === "audio-choice")
    ) {
      // Calculate max possible score from all options (or 1 if none has points)
      maxScore = Math.max(
        1,
        ...question.options.map((opt) => opt.pointValue ?? 0)
      );

      // In multiple-answers scenarios, maxScore might logically be the sum of all positive points
      if (question.allowMultipleAnswers) {
        maxScore = question.options.reduce(
          (sum, opt) => sum + Math.max(0, opt.pointValue ?? 0),
          0
        ) || 1;
      }

      // Sum the points of the selected options
      answer.answerOptions.forEach((optionId) => {
        const option = question.options?.find((opt) => opt.id === optionId);
        if (option) {
          autoScore += option.pointValue ?? 0;
        }
      });
    } else {
      // Fallback for other question types in weighted section
      const fallbackMode = calculateIsCorrect(question, answer);
      const fallbackMax = question.pointValue || 1;
      autoScore = fallbackMode ? fallbackMax : 0;
      maxScore = fallbackMax;
    }

    return {
      autoScore,
      maxScore,
      needsReview: false,
    };
  }

  // Fallback to percentage mode
  return {
    autoScore: isCorrect ? 1 : 0,
    maxScore: 1,
    needsReview: false,
  };
}

/**
 * Check if test results can be shown to participant
 * Results are blocked if ANY question needs review
 */
export function canShowResults(grades: Doc<"questionGrade">[]): boolean {
  return !grades.some((g) => g.needsReview);
}
