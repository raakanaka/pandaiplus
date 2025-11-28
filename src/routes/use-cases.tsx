import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { MarketingLayout, Section } from "@/components/marketing";

export const Route = createFileRoute("/use-cases")({
  component: UseCasesPage,
  head: () => ({
    meta: [
      {
        title: "Use Cases - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "Discover how educators, companies, training centers, and self-learners use Evaly for their testing needs.",
      },
    ],
  }),
});

const useCases = [
  {
    id: "educators",
    icon: GraduationCapIcon,
    title: "educators",
    description: "streamline classroom assessments and track student progress",
    columns: [
      {
        title: "classroom testing",
        items: ["quick pop quizzes", "midterm exams", "final assessments"],
      },
      {
        title: "student management",
        items: ["progress tracking", "grade analytics", "parent reports"],
      },
    ],
  },
  {
    id: "companies",
    icon: BuildingsIcon,
    title: "companies",
    description: "enhance employee training and validate skills across teams",
    columns: [
      {
        title: "training & development",
        items: ["onboarding tests", "skills assessments", "compliance training"],
      },
      {
        title: "hr & recruitment",
        items: [
          "candidate screening",
          "performance reviews",
          "certification tracking",
        ],
      },
    ],
  },
  {
    id: "training-centers",
    icon: UsersIcon,
    title: "training centers",
    description: "manage courses and certifications with professional testing",
    columns: [
      {
        title: "course management",
        items: [
          "module completion tests",
          "skill validations",
          "progress monitoring",
        ],
      },
      {
        title: "certifications",
        items: ["certification exams", "badge tracking", "renewal tests"],
      },
    ],
  },
  {
    id: "self-learners",
    icon: BookOpenIcon,
    title: "self-learners",
    description: "practice and validate knowledge at your own pace",
    columns: [
      {
        title: "practice & study",
        items: ["knowledge checks", "practice tests", "flashcard quizzes"],
      },
      {
        title: "progress tracking",
        items: ["study progress", "skill building", "performance analytics"],
      },
    ],
  },
];

function UseCasesPage() {
  return (
    <MarketingLayout maxWidth="4xl">
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <div className="space-y-6">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground">
            USE CASES
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Perfect for every
            <br />
            testing <span className="text-primary">need</span>
          </h1>

          <p className="text-muted-foreground max-w-xl">
            from classrooms to corporate training,
            <br />
            evaly adapts to your specific requirements.
          </p>
        </div>
      </Section>

      {/* Use Cases Grid */}
      <Section bordered className="py-16">
        <div className="grid grid-cols-1 gap-8">
          {useCases.map((useCase) => (
            <div
              key={useCase.id}
              id={useCase.id}
              className="border rounded-lg p-6 scroll-mt-24"
            >
              <div className="flex items-start gap-4">
                <useCase.icon className="h-8 w-8 text-primary mt-1 shrink-0" />
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-3">{useCase.title}</h2>
                  <p className="text-muted-foreground mb-4">
                    {useCase.description}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {useCase.columns.map((column) => (
                      <div key={column.title}>
                        <h3 className="font-bold text-sm mb-2">
                          {column.title}
                        </h3>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {column.items.map((item) => (
                            <li key={item} className="flex items-center gap-2">
                              <CheckCircleIcon className="h-3 w-3 text-primary" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section bordered className="py-16">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">ready for your use case?</h2>
          <p className="text-muted-foreground">
            start testing today - completely free during alpha
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
            <Link to="/app">
              <Button size="lg">
                get started now
                <ArrowRightIcon className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
