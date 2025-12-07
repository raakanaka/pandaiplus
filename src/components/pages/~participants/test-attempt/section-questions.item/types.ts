import type { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";

// Derive types from Convex queries
type TestAttemptData = NonNullable<typeof api.participant.testAttempt.getById._returnType>;
type AnswersData = typeof api.participant.testAttemptAnswer.getByAttemptId._returnType;

export type Question = TestAttemptData["questions"][number];
export type Answer = NonNullable<AnswersData>[number];
export type QuestionOption = NonNullable<Question["options"]>[number];
export type QuestionSettings = Question["settings"];

// Base props - just IDs, components fetch their own data
export interface BaseAnswerProps {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
}

// For components that show save indicator in parent
export interface WithSaveState {
  onSaveStateChange?: (showSaved: boolean) => void;
}
