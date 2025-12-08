import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import LayoutTransition from "@/components/layout/layout-transition";

export const Pagination = ({ referenceId }: { referenceId: string }) => {
  const { questionId, selectedSectionId, testId } = useSearch({
    from: "/(organizer)/app/questions/details",
  });
  const navigate = useNavigate();

  const questions = useQuery(api.organizer.question.getAllByReferenceId, {
    referenceId,
  });
  const currentQuestion = useMemo(() => {
    return questions?.find((question) => question._id === questionId);
  }, [questions, questionId]);

  return (
    <LayoutTransition className="flex flex-row items-center gap-2">
      <Button
        variant={"outline"}
        size={"icon"}
        disabled={currentQuestion?.order === 1}
        onClick={() => {
          if (!currentQuestion) return;
          const previousQuestion = questions?.[currentQuestion?.order - 2];
          if (previousQuestion) {
            navigate({
              to: "/app/questions/details",
              search: {
                questionId: previousQuestion._id,
                selectedSectionId,
                testId,
              },
            });
          }
        }}
      >
        <CaretLeftIcon />
      </Button>
      {questions && currentQuestion ? (
        <div className="gap-0.5 flex flex-row items-center text-base select-none">
          {currentQuestion?.order}
          <span className="text-sm">/</span>
          {questions?.length}
        </div>
      ) : (
        <CircleNotchIcon className="size-4 animate-spin" />
      )}
      <Button
        variant={"outline"}
        size={"icon"}
        disabled={currentQuestion?.order === questions?.length}
        onClick={() => {
          if (!currentQuestion) return;
          const nextQuestion = questions?.[currentQuestion?.order];
          if (nextQuestion) {
            navigate({
              to: "/app/questions/details",
              search: {
                questionId: nextQuestion._id,
                selectedSectionId,
                testId,
              },
            });
          }
        }}
      >
        <CaretRightIcon />
      </Button>
    </LayoutTransition>
  );
};
