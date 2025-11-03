import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { RefreshCw, Users, Clock, CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function MonitorPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { participants } = useTestV2(testId);

  const inProgress = participants.filter((p) => p.status === "in_progress");
  const completed = participants.filter((p) => p.status === "completed");

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "in_progress":
        return (
          <Badge variant="default" className="gap-1">
            <PlayCircle className="size-3" />
            In Progress
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="secondary" className="gap-1">
            <CheckCircle2 className="size-3" />
            Completed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <Circle className="size-3" />
            Not Started
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium">Live Monitoring</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Track participants in real-time
          </p>
        </div>
        <Button variant="outline" size="sm">
          <RefreshCw className="size-4" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Users className="size-4" />
            <span className="text-sm">Total Participants</span>
          </div>
          <p className="text-3xl font-semibold">{participants.length}</p>
        </div>
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <PlayCircle className="size-4" />
            <span className="text-sm">In Progress</span>
          </div>
          <p className="text-3xl font-semibold">{inProgress.length}</p>
        </div>
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <CheckCircle2 className="size-4" />
            <span className="text-sm">Completed</span>
          </div>
          <p className="text-3xl font-semibold">{completed.length}</p>
        </div>
      </div>

      {/* Participants List */}
      <div className="space-y-4">
        <h3 className="font-medium">Active Participants</h3>
        <div className="border rounded-lg divide-y">
          {participants.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="size-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                No participants yet. Share your test to get started.
              </p>
            </div>
          ) : (
            participants.map((participant) => (
              <div key={participant.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  {/* Participant Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{participant.name}</h4>
                      {getStatusBadge(participant.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {participant.email}
                    </p>
                  </div>

                  {/* Progress & Time */}
                  <div className="flex flex-col items-end gap-2">
                    {participant.status === "in_progress" && (
                      <>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {participant.progress}% Complete
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="size-3" />
                            {participant.timeSpent} min elapsed
                          </div>
                        </div>
                        <div className="w-32 h-2 bg-accent rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${participant.progress}%` }}
                          />
                        </div>
                      </>
                    )}

                    {participant.status === "completed" && (
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          Score: {participant.score}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {participant.completedAt &&
                            formatDistanceToNow(participant.completedAt, {
                              addSuffix: true,
                            })}
                        </div>
                      </div>
                    )}

                    {participant.status === "not_started" && (
                      <div className="text-xs text-muted-foreground">
                        Invited, not started
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
