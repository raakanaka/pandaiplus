import { cn } from "@/lib/utils";
import SectionQuestionItem from "./section-questions.item";
import { Separator } from "@/components/ui/separator";

const SectionQuestions = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn(
        "flex flex-col gap-16 container max-w-screen-md",
        className
      )}
    >
      {Array.from({ length: 10 }).map((_, index) => (
        <>
          <SectionQuestionItem key={index} />
        </>
      ))}
    </div>
  );
};

export default SectionQuestions;
