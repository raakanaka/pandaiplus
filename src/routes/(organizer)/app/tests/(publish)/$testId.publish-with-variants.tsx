import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  FileQuestion,
  Shield,
  Users,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/(organizer)/app/tests/(publish)/$testId/publish-with-variants")({
  component: PublishVariantsPage,
});

// Dummy data
const dummyData = {
  test: { title: "Mathematics Final Exam" },
  questionCount: 15,
  sectionCount: 3,
  sections: [
    { title: "Algebra", subtitle: "Multiple choice questions", questionCount: 5, duration: 10 },
    { title: "Calculus", subtitle: "Short answer problems", questionCount: 7, duration: 20 },
    { title: "Geometry", subtitle: "Essay questions", questionCount: 3, duration: 30 },
  ],
  totalSectionDuration: 60,
  hasSchedule: true,
  scheduledStart: new Date(2025, 10, 13, 9, 0), // Nov 15, 2025 at 9:00 AM
  scheduledEnd: new Date(2025, 10, 15, 11, 0), // Nov 15, 2025 at 11:00 AM
  accessType: "private" as const,
  hasPassword: true,
  participantCount: 25,
};

function PublishVariantsPage() {
  return (
    <div className="w-full space-y-24 pb-12">
      <Variant3 />
    </div>
  );
}

// Helper component for full page layout
function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <Button variant="ghost" size="sm" className="-ml-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div>
          <h1 className="text-2xl font-bold">{dummyData.test.title}</h1>
          <p className="text-muted-foreground mt-1">Review your test before publishing</p>
        </div>
      </div>

      {children}

      {/* Actions */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t">
        <Button variant="outline">Cancel</Button>
        <Button>Publish Test</Button>
      </div>
    </div>
  );
}

// Variant 3: Section badges with merged Duration & Schedule
function Variant3() {
  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Test Summary</h2>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <FileQuestion className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Content</p>
                <p className="text-sm text-muted-foreground mb-2">
                  {dummyData.questionCount} questions in {dummyData.sectionCount} sections
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {dummyData.sections.map((section, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground"
                    >
                      <span>{section.title}</span>
                      <span className="text-[10px] opacity-70">
                        {section.questionCount} questions · {section.duration} min
                      </span>
                    </span>
                  ))}
                </div>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Edit
              </a>
            </div>

            <Separator />

            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Schedule</p>
                <p className="text-sm text-muted-foreground">
                  {format(dummyData.scheduledStart, "MMM d, yyyy 'at' h:mm a")} to {format(dummyData.scheduledEnd, "MMM d, yyyy 'at' h:mm a")}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Test duration: {dummyData.totalSectionDuration} minutes
                </p>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Edit
              </a>
            </div>

            <Separator />

            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Access</p>
                <p className="text-sm text-muted-foreground capitalize">{dummyData.accessType}</p>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Edit
              </a>
            </div>
            <Separator />

            <div className="flex items-start gap-3">
              <Users className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Participants</p>
                <p className="text-sm text-muted-foreground">{dummyData.participantCount} participants</p>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Manage
              </a>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
          <p className="text-sm font-medium">What happens when you publish?</p>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Test will become available at the scheduled start time</li>
            <li>Participants can access it using the test link</li>
            <li>Test will automatically end at the scheduled end time</li>
          </ul>
        </div>
      </div>
    </PageLayout>
  );
}

// Schedule Variant 1: Inline duration with time
function ScheduleVariant1() {
  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Schedule Variant 1: Inline Duration</h2>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Schedule</p>
                <p className="text-sm text-muted-foreground">
                  {format(dummyData.scheduledStart, "MMM d, yyyy 'at' h:mm a")} to {format(dummyData.scheduledEnd, "h:mm a")} ({dummyData.totalSectionDuration} min)
                </p>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Edit
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// Schedule Variant 2: Two lines, compact
function ScheduleVariant2() {
  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Schedule Variant 2: Compact Two Lines</h2>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Schedule</p>
                <p className="text-sm text-muted-foreground">
                  {format(dummyData.scheduledStart, "MMM d, yyyy · h:mm a")} - {format(dummyData.scheduledEnd, "h:mm a")}
                </p>
                <p className="text-sm text-muted-foreground">
                  Test duration: {dummyData.totalSectionDuration} minutes
                </p>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Edit
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// Schedule Variant 3: Badge style (handles multi-day schedules)
function ScheduleVariant3() {
  const isSameDay = format(dummyData.scheduledStart, "yyyy-MM-dd") === format(dummyData.scheduledEnd, "yyyy-MM-dd");

  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Schedule Variant 3: Badge Style</h2>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Schedule</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm text-muted-foreground">
                    {isSameDay
                      ? `${format(dummyData.scheduledStart, "MMM d, yyyy 'at' h:mm a")} to ${format(dummyData.scheduledEnd, "h:mm a")}`
                      : `${format(dummyData.scheduledStart, "MMM d, yyyy 'at' h:mm a")} to ${format(dummyData.scheduledEnd, "MMM d, yyyy 'at' h:mm a")}`
                    }
                  </p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground">
                    {dummyData.totalSectionDuration} min
                  </span>
                </div>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Edit
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// Schedule Variant 4: Simple single line
function ScheduleVariant4() {
  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Schedule Variant 4: Simple Single Line</h2>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Schedule</p>
                <p className="text-sm text-muted-foreground">
                  {format(dummyData.scheduledStart, "MMM d 'at' h:mm a")} - {format(dummyData.scheduledEnd, "h:mm a")}
                </p>
              </div>
              <a href="#" className="text-sm text-primary hover:underline shrink-0">
                Edit
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}