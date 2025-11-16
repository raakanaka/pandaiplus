import {
  createFileRoute,
  useParams,
  useNavigate,
} from "@tanstack/react-router";
import LayoutTransition from "@/components/layout/layout-transition";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import QuestionCard from "@/components/shared/question-card";
import type { FunctionReturnType } from "convex/server";
import type { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { LoadingCard } from "@/components/ui/loading-states";
import { Skeleton } from "@/components/ui/skeleton";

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

  const [isGenerating, setIsGenerating] = useState(true);

  return (
    <div className="relative">
      <Button
        variant={"ghost"}
        className="mb-4"
        onClick={() => navigate({ to: "/app/questions/create" })}
      >
        <ArrowLeftIcon />
        Back
      </Button>
      <div className="mt-6 max-w-screen-md mx-auto space-y-6">
        {!isGenerating ? (
          dummyQuestions.map((question, index) => (
            <QuestionCard
              key={question._id}
              index={index}
              totalQuestions={dummyQuestions.length}
              question={question}
              onCardClick={() => {}}
            />
          ))
        ) : (
          < >
            <Skeleton className="h-40 w-full"/>
            <Skeleton className="h-40 w-full"/>
            <Skeleton className="h-40 w-full"/>
            <Skeleton className="h-40 w-full"/>
          </>
        )}
      </div>
      {!isGenerating ? (
        <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background/50 via-90% to-transparent h-40 flex items-end">
          <div className="flex flex-row items-center max-w-md mx-auto w-full mb-4 gap-2">
            <Input
              placeholder="Modify the results..."
              className="flex-1 px-4 text-base h-10"
            />
            <Button variant={"default"} size={"lg"}>
              <ArrowUpIcon />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

type Question = FunctionReturnType<
  typeof api.organizer.testSection.getByTestId
>[number]["questions"][number];

const dummyQuestions: Question[] = [
  {
    _id: "dummy-question-1" as any,
    _creationTime: Date.now(),
    question: "What is the capital of France?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "London", isCorrect: false },
      { id: "opt-2", text: "Paris", isCorrect: true },
      { id: "opt-3", text: "Berlin", isCorrect: false },
      { id: "opt-4", text: "Madrid", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 1,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-2" as any,
    _creationTime: Date.now(),
    question: "Which planet is known as the Red Planet?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "Venus", isCorrect: false },
      { id: "opt-2", text: "Mars", isCorrect: true },
      { id: "opt-3", text: "Jupiter", isCorrect: false },
      { id: "opt-4", text: "Saturn", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 2,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-3" as any,
    _creationTime: Date.now(),
    question: "What is the largest ocean on Earth?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "Atlantic Ocean", isCorrect: false },
      { id: "opt-2", text: "Indian Ocean", isCorrect: false },
      { id: "opt-3", text: "Pacific Ocean", isCorrect: true },
      { id: "opt-4", text: "Arctic Ocean", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 3,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-4" as any,
    _creationTime: Date.now(),
    question: "Who wrote 'Romeo and Juliet'?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "Charles Dickens", isCorrect: false },
      { id: "opt-2", text: "William Shakespeare", isCorrect: true },
      { id: "opt-3", text: "Jane Austen", isCorrect: false },
      { id: "opt-4", text: "Mark Twain", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 4,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-5" as any,
    _creationTime: Date.now(),
    question: "What is the chemical symbol for gold?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "Go", isCorrect: false },
      { id: "opt-2", text: "Au", isCorrect: true },
      { id: "opt-3", text: "Gd", isCorrect: false },
      { id: "opt-4", text: "Ag", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 5,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-6" as any,
    _creationTime: Date.now(),
    question: "How many continents are there?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "5", isCorrect: false },
      { id: "opt-2", text: "6", isCorrect: false },
      { id: "opt-3", text: "7", isCorrect: true },
      { id: "opt-4", text: "8", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 6,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-7" as any,
    _creationTime: Date.now(),
    question: "What is the speed of light?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "299,792,458 m/s", isCorrect: true },
      { id: "opt-2", text: "150,000,000 m/s", isCorrect: false },
      { id: "opt-3", text: "500,000,000 m/s", isCorrect: false },
      { id: "opt-4", text: "100,000,000 m/s", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 7,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-8" as any,
    _creationTime: Date.now(),
    question: "Who painted the Mona Lisa?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "Vincent van Gogh", isCorrect: false },
      { id: "opt-2", text: "Leonardo da Vinci", isCorrect: true },
      { id: "opt-3", text: "Pablo Picasso", isCorrect: false },
      { id: "opt-4", text: "Michelangelo", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 8,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-9" as any,
    _creationTime: Date.now(),
    question: "What is the smallest prime number?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "0", isCorrect: false },
      { id: "opt-2", text: "1", isCorrect: false },
      { id: "opt-3", text: "2", isCorrect: true },
      { id: "opt-4", text: "3", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 9,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-10" as any,
    _creationTime: Date.now(),
    question: "What is the capital of Japan?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "Osaka", isCorrect: false },
      { id: "opt-2", text: "Kyoto", isCorrect: false },
      { id: "opt-3", text: "Tokyo", isCorrect: true },
      { id: "opt-4", text: "Hiroshima", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 10,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-11" as any,
    _creationTime: Date.now(),
    question: "How many bones are in the adult human body?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "186", isCorrect: false },
      { id: "opt-2", text: "206", isCorrect: true },
      { id: "opt-3", text: "226", isCorrect: false },
      { id: "opt-4", text: "246", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 11,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-12" as any,
    _creationTime: Date.now(),
    question: "What is the largest mammal in the world?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "African Elephant", isCorrect: false },
      { id: "opt-2", text: "Blue Whale", isCorrect: true },
      { id: "opt-3", text: "Giraffe", isCorrect: false },
      { id: "opt-4", text: "Polar Bear", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 12,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-13" as any,
    _creationTime: Date.now(),
    question: "In what year did World War II end?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "1943", isCorrect: false },
      { id: "opt-2", text: "1944", isCorrect: false },
      { id: "opt-3", text: "1945", isCorrect: true },
      { id: "opt-4", text: "1946", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 13,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-14" as any,
    _creationTime: Date.now(),
    question: "What is the hardest natural substance on Earth?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "Gold", isCorrect: false },
      { id: "opt-2", text: "Iron", isCorrect: false },
      { id: "opt-3", text: "Diamond", isCorrect: true },
      { id: "opt-4", text: "Platinum", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 14,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
  {
    _id: "dummy-question-15" as any,
    _creationTime: Date.now(),
    question: "What is the boiling point of water at sea level?",
    type: "multiple-choice",
    options: [
      { id: "opt-1", text: "90°C", isCorrect: false },
      { id: "opt-2", text: "100°C", isCorrect: true },
      { id: "opt-3", text: "110°C", isCorrect: false },
      { id: "opt-4", text: "120°C", isCorrect: false },
    ],
    pointValue: 1,
    allowMultipleAnswers: false,
    order: 15,
    organizationId: "org_123" as Id<"organization">,
    referenceId: "ref_123" as Id<"question">,
  },
];
