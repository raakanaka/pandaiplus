import { useParams, Link } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { TextShimmer } from "@/components/ui/text-shimmer";

export default function ReviewPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });

  const results = useQuery(api.organizer.testResult.getResultsWithScores, {
    testId: testId as Id<"test">,
  });

  if (!results) {
    return (
      <div className="space-y-6">
        <div className="p-12 text-center">
          <TextShimmer>Loading submissions...</TextShimmer>
        </div>
      </div>
    );
  }

  const completedCount = results.filter((r) => r.isCompleted).length;
  const avgScore =
    results.length > 0
      ? Math.round(
          results.reduce((sum, r) => sum + r.percentage, 0) / results.length
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <UsersIcon className="size-4 text-primary" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Submissions
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {results.length}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Total received</p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircleIcon
                className="size-4 text-emerald-500"
                weight="fill"
              />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Completed
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {completedCount}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Ready for review</p>
        </div>

        <div className="p-4 rounded-2xl border bg-card col-span-2 sm:col-span-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <TrophyIcon className="size-4 text-amber-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Avg Score
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">{avgScore}%</div>
          <p className="text-xs text-muted-foreground mt-1">Overall average</p>
        </div>
      </div>

      {/* Participants Table */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="text-sm font-medium">Submissions</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Click on a participant to review and grade their submission
          </p>
        </div>

        {results.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">
            No submissions yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4 min-w-[180px]">
                    Participant
                  </TableHead>
                  <TableHead className="text-center hidden sm:table-cell">
                    Status
                  </TableHead>
                  <TableHead className="text-center hidden sm:table-cell">
                    Progress
                  </TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead className="pr-4 w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => {
                  const initials =
                    result.participantName
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase() || "?";

                  return (
                    <Link
                      key={result.participantId}
                      to="/app/tests/$testId/results/$participantId"
                      params={{
                        testId,
                        participantId: result.participantId,
                      }}
                      className="table-row group cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-7 shrink-0">
                            <AvatarImage src={result.participantImage} />
                            <AvatarFallback className="text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">
                              {result.participantName || "Anonymous"}
                            </div>
                            <div className="text-xs text-muted-foreground sm:hidden">
                              {result.isCompleted ? "Done" : "In Progress"} ·{" "}
                              {result.completedSectionsCount}/
                              {result.attempts.length}
                            </div>
                            {result.completedAt && (
                              <div className="text-xs text-muted-foreground hidden sm:block">
                                {new Date(result.completedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell">
                        <Badge
                          variant={result.isCompleted ? "success" : "secondary"}
                          className="text-xs"
                        >
                          {result.isCompleted ? "Done" : "In Progress"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell">
                        <span className="text-sm tabular-nums">
                          {result.completedSectionsCount}/{result.attempts.length}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="text-sm font-medium tabular-nums">
                          {result.totalScore}/{result.maxPossibleScore}
                        </div>
                        <div className="text-xs text-muted-foreground tabular-nums">
                          {result.percentage}%
                        </div>
                      </TableCell>
                      <TableCell className="pr-4">
                        <CaretRightIcon className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </TableCell>
                    </Link>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
