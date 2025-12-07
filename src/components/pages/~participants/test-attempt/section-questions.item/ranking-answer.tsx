import { useCallback, useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { Reorder, useDragControls } from "motion/react";
import { DotsSixVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsSixVertical";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { QuestionOption } from "./types";

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

interface RankingAnswerProps {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  options: QuestionOption[] | undefined;
}

export function RankingAnswer({ questionId, testAttemptId, options }: RankingAnswerProps) {
  const initializedRef = useRef(false);
  const shuffledOrderRef = useRef<string[] | null>(null);

  // Fetch answer for this question
  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  // Mutation with optimistic update
  const saveAnswer = useMutation(api.participant.testAttemptAnswer.setAnswer).withOptimisticUpdate(
    (localStore, args) => {
      const currentAnswers = localStore.getQuery(api.participant.testAttemptAnswer.getByAttemptId, {
        testAttemptId,
      });
      if (!currentAnswers) return;

      const existingIndex = currentAnswers.findIndex(a => a.questionId === questionId);

      if (existingIndex >= 0) {
        const updated = [...currentAnswers];
        updated[existingIndex] = { ...updated[existingIndex], answerOptions: args.answerOptions };
        localStore.setQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId }, updated);
      } else {
        localStore.setQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId }, [
          ...currentAnswers,
          {
            _id: `temp_${questionId}` as Id<"testAttemptAnswer">,
            _creationTime: Date.now(),
            testId: "" as Id<"test">,
            testAttemptId,
            questionId,
            testSectionId: "" as Id<"testSection">,
            answerOptions: args.answerOptions,
          },
        ]);
      }
    }
  );

  // Compute items from answer or shuffled order
  const items = useMemo(() => {
    if (!options || options.length === 0) return [];

    if (answer?.answerOptions && answer.answerOptions.length > 0) {
      const ordered = answer.answerOptions
        .map(id => options.find(o => o.id === id))
        .filter((o): o is QuestionOption => o !== undefined);
      if (ordered.length === options.length) return ordered;
    }

    if (!shuffledOrderRef.current) {
      shuffledOrderRef.current = shuffleArray([...options]).map(o => o.id);
    }

    return shuffledOrderRef.current
      .map(id => options.find(o => o.id === id))
      .filter((o): o is QuestionOption => o !== undefined);
  }, [options, answer?.answerOptions]);

  // Auto-save shuffled order on first render
  useEffect(() => {
    if (initializedRef.current || !options?.length) return;
    if (!answer?.answerOptions?.length && shuffledOrderRef.current) {
      initializedRef.current = true;
      saveAnswer({ questionId, testAttemptId, answerOptions: shuffledOrderRef.current });
    } else {
      initializedRef.current = true;
    }
  }, [options, answer?.answerOptions, questionId, testAttemptId, saveAnswer]);

  const handleReorder = useCallback((newOrder: QuestionOption[]) => {
    saveAnswer({ questionId, testAttemptId, answerOptions: newOrder.map(item => item.id) });
  }, [questionId, testAttemptId, saveAnswer]);

  if (!options?.length) {
    return <p className="text-sm text-muted-foreground italic mt-3">No items to rank</p>;
  }

  return (
    <Reorder.Group values={items} onReorder={handleReorder} className="space-y-2 mt-3">
      {items.map((item, index) => (
        <RankingItem key={item.id} item={item} index={index} />
      ))}
    </Reorder.Group>
  );
}

function RankingItem({ item, index }: { item: QuestionOption; index: number }) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      className="flex items-center gap-3 p-3 rounded-lg border bg-background transition-colors cursor-grab active:cursor-grabbing hover:border-primary/30"
    >
      <button
        type="button"
        onPointerDown={(e) => controls.start(e)}
        className="touch-none cursor-grab active:cursor-grabbing"
      >
        <DotsSixVerticalIcon className="size-5 text-muted-foreground" />
      </button>
      <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary/10 text-primary text-sm font-semibold shrink-0">
        {index + 1}
      </div>
      <span className="text-sm flex-1">{item.text}</span>
    </Reorder.Item>
  );
}
