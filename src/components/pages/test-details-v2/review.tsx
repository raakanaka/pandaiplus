import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { Search, Eye, CheckCircle2, XCircle, Users } from "lucide-react";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

export default function ReviewPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { participants } = useTestV2(testId);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const completedParticipants = participants.filter((p) => p.status === "completed");

  const filteredParticipants = completedParticipants.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "passed" && p.score && p.score >= 70) ||
      (filterStatus === "failed" && p.score && p.score < 70);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-medium">Review Answers</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Review individual participant submissions
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Results</SelectItem>
            <SelectItem value="passed">Passed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results List */}
      <div className="border rounded-lg divide-y">
        {filteredParticipants.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="size-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              {completedParticipants.length === 0
                ? "No completed submissions yet"
                : "No results match your filters"}
            </p>
          </div>
        ) : (
          filteredParticipants.map((participant) => {
            const isPassed = participant.score && participant.score >= 70;

            return (
              <div key={participant.id} className="p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  {/* Participant Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{participant.name}</h4>
                      {isPassed ? (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle2 className="size-3" />
                          Passed
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <XCircle className="size-3" />
                          Failed
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {participant.email}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Score</div>
                      <div className="text-lg font-semibold">
                        {participant.score}%
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Time</div>
                      <div className="text-lg font-semibold">
                        {participant.timeSpent} min
                      </div>
                    </div>
                    <div className="text-right min-w-[100px]">
                      <div className="text-sm text-muted-foreground">Submitted</div>
                      <div className="text-sm">
                        {participant.completedAt &&
                          formatDistanceToNow(participant.completedAt, {
                            addSuffix: true,
                          })}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <Button variant="outline" size="sm">
                    <Eye className="size-4" />
                    View Details
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Summary */}
      {filteredParticipants.length > 0 && (
        <div className="border rounded-lg p-4 bg-accent/20">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-semibold">
                {filteredParticipants.length}
              </div>
              <div className="text-sm text-muted-foreground">Total Submissions</div>
            </div>
            <div>
              <div className="text-2xl font-semibold">
                {
                  filteredParticipants.filter((p) => p.score && p.score >= 70)
                    .length
                }
              </div>
              <div className="text-sm text-muted-foreground">Passed</div>
            </div>
            <div>
              <div className="text-2xl font-semibold">
                {(
                  filteredParticipants.reduce(
                    (sum, p) => sum + (p.score || 0),
                    0
                  ) / filteredParticipants.length
                ).toFixed(1)}
                %
              </div>
              <div className="text-sm text-muted-foreground">Average Score</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
