import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import {
  Download,
  Users,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  Target,
} from "lucide-react";

export default function AnalyticsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { analytics } = useTestV2(testId);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium">Analytics</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Performance insights and statistics
          </p>
        </div>
        <Button variant="outline">
          <Download className="size-4" />
          Export Report
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Users className="size-4" />
            <span className="text-sm">Total Participants</span>
          </div>
          <p className="text-3xl font-semibold mb-1">
            {analytics.totalParticipants}
          </p>
          <div className="flex items-center gap-1 text-xs">
            <span className="text-green-600 flex items-center gap-0.5">
              <TrendingUp className="size-3" />
              {analytics.completed}
            </span>
            <span className="text-muted-foreground">completed</span>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Target className="size-4" />
            <span className="text-sm">Average Score</span>
          </div>
          <p className="text-3xl font-semibold mb-1">
            {analytics.averageScore.toFixed(1)}%
          </p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            Out of 100 points
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Clock className="size-4" />
            <span className="text-sm">Average Time</span>
          </div>
          <p className="text-3xl font-semibold mb-1">
            {analytics.averageTime.toFixed(1)}
          </p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            minutes per attempt
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <CheckCircle2 className="size-4" />
            <span className="text-sm">Pass Rate</span>
          </div>
          <p className="text-3xl font-semibold mb-1">{analytics.passRate}%</p>
          <div className="flex items-center gap-1 text-xs">
            <span className="text-green-600">
              {Math.round((analytics.passRate / 100) * analytics.completed)}
            </span>
            <span className="text-muted-foreground">
              of {analytics.completed} passed
            </span>
          </div>
        </div>
      </div>

      {/* Score Distribution */}
      <div className="space-y-4">
        <div>
          <h3 className="font-medium">Score Distribution</h3>
          <p className="text-sm text-muted-foreground mt-1">
            How participants scored on this test
          </p>
        </div>

        <div className="border rounded-lg p-6">
          <div className="space-y-3">
            {[
              { range: "90-100%", count: 5, color: "bg-green-500" },
              { range: "80-89%", count: 8, color: "bg-green-400" },
              { range: "70-79%", count: 12, color: "bg-yellow-400" },
              { range: "60-69%", count: 6, color: "bg-orange-400" },
              { range: "0-59%", count: 3, color: "bg-red-400" },
            ].map((bucket) => (
              <div key={bucket.range} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{bucket.range}</span>
                  <span className="text-muted-foreground">
                    {bucket.count} participants
                  </span>
                </div>
                <div className="w-full h-3 bg-accent rounded-full overflow-hidden">
                  <div
                    className={`h-full ${bucket.color} transition-all`}
                    style={{
                      width: `${(bucket.count / analytics.totalParticipants) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Question Performance */}
      <div className="space-y-4">
        <div>
          <h3 className="font-medium">Question Performance</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Difficulty analysis for each question
          </p>
        </div>

        <div className="border rounded-lg divide-y">
          {analytics.questionStats.map((stat, index) => (
            <div key={stat.questionId} className="p-4">
              <div className="flex items-start gap-4">
                <div className="size-8 rounded-full bg-accent flex items-center justify-center font-medium text-sm flex-shrink-0">
                  {index + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-medium mb-2">{stat.questionText}</h4>

                  <div className="flex items-center gap-4">
                    {/* Correct Rate */}
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Correct Rate
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-2 bg-accent rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              stat.correctRate >= 70
                                ? "bg-green-500"
                                : stat.correctRate >= 50
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${stat.correctRate}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">
                          {stat.correctRate}%
                        </span>
                      </div>
                    </div>

                    {/* Average Time */}
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Avg. Time
                      </div>
                      <div className="flex items-center gap-1 text-sm font-medium">
                        <Clock className="size-3 text-muted-foreground" />
                        {stat.averageTime.toFixed(1)}m
                      </div>
                    </div>

                    {/* Difficulty Badge */}
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Difficulty
                      </div>
                      {stat.correctRate >= 70 ? (
                        <Badge variant="secondary" className="gap-1">
                          <TrendingDown className="size-3" />
                          Easy
                        </Badge>
                      ) : stat.correctRate >= 50 ? (
                        <Badge variant="secondary" className="gap-1">
                          Medium
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <TrendingUp className="size-3" />
                          Hard
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      <div className="space-y-4">
        <div>
          <h3 className="font-medium">Key Insights</h3>
          <p className="text-sm text-muted-foreground mt-1">
            AI-powered recommendations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border rounded-lg p-4 bg-blue-50 dark:bg-blue-950/20">
            <div className="flex items-start gap-3">
              <div className="size-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="size-4 text-white" />
              </div>
              <div>
                <h4 className="font-medium mb-1">Strong Performance</h4>
                <p className="text-sm text-muted-foreground">
                  88.5% average score indicates participants are well-prepared.
                  Consider increasing difficulty for future tests.
                </p>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-amber-50 dark:bg-amber-950/20">
            <div className="flex items-start gap-3">
              <div className="size-8 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0">
                <Target className="size-4 text-white" />
              </div>
              <div>
                <h4 className="font-medium mb-1">Question Difficulty</h4>
                <p className="text-sm text-muted-foreground">
                  Question 2 has a low correct rate (50%). Consider reviewing
                  wording or providing additional context.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
