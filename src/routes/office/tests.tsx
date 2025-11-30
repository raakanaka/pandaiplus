import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";

export const Route = createFileRoute("/office/tests")({
  component: TestsPage,
});

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { variant: "default" | "secondary" | "outline"; className?: string }> = {
    draft: { variant: "secondary" },
    active: { variant: "default", className: "bg-green-500 hover:bg-green-500/90" },
    scheduled: { variant: "outline", className: "border-blue-500 text-blue-500" },
    paused: { variant: "outline", className: "border-amber-500 text-amber-500" },
    finished: { variant: "outline" },
  };

  const { variant, className } = config[status] || { variant: "secondary" as const };

  return (
    <Badge variant={variant} className={className}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

function TableRowSkeleton() {
  return (
    <TableRow className="animate-pulse">
      <TableCell>
        <div>
          <div className="h-4 w-48 bg-muted rounded mb-1" />
          <div className="h-3 w-32 bg-muted rounded" />
        </div>
      </TableCell>
      <TableCell><div className="h-5 w-16 bg-muted rounded" /></TableCell>
      <TableCell className="text-center"><div className="h-4 w-8 bg-muted rounded mx-auto" /></TableCell>
      <TableCell><div className="h-4 w-24 bg-muted rounded" /></TableCell>
      <TableCell><div className="h-8 w-8 bg-muted rounded" /></TableCell>
    </TableRow>
  );
}

function TestsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "active" | "scheduled" | "paused" | "finished">("all");

  const testsData = useQuery(api.office.tests.listTests, {
    search: search || undefined,
    status: statusFilter,
    limit: 50,
  });

  const testStats = useQuery(api.office.tests.getTestStats);
  const forceFinishTest = useMutation(api.office.tests.forceFinishTest);
  const deleteTest = useMutation(api.office.tests.deleteTest);

  const handleForceFinish = async (testId: Id<"test">, testTitle: string) => {
    if (!confirm(`Are you sure you want to force stop "${testTitle}"? All participants will be kicked out.`)) {
      return;
    }
    try {
      await forceFinishTest({ testId });
      toast.success("Test stopped");
    } catch {
      toast.error("Failed to stop test");
    }
  };

  const handleDelete = async (testId: Id<"test">, testTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${testTitle}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await deleteTest({ testId });
      toast.success("Test deleted");
    } catch {
      toast.error("Failed to delete test");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Tests</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View all tests across the platform
          {testsData && <span className="ml-1">({testsData.total} total)</span>}
        </p>
      </div>

      {/* Stats Cards */}
      {testStats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">Total Tests</p>
            <p className="text-2xl font-semibold mt-1">{testStats.total.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">Active</p>
            <p className="text-2xl font-semibold mt-1 text-green-500">{testStats.active}</p>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">Scheduled</p>
            <p className="text-2xl font-semibold mt-1 text-blue-500">{testStats.scheduled}</p>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">Draft</p>
            <p className="text-2xl font-semibold mt-1">{testStats.draft}</p>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">Completed Attempts</p>
            <p className="text-2xl font-semibold mt-1">{testStats.completedAttempts.toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search tests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="draft">Draft</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
                <TabsTrigger value="finished">Finished</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Test</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Participants</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {testsData ? (
              testsData.tests.length > 0 ? (
                testsData.tests.map((test) => (
                  <TableRow key={test.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{test.title}</p>
                        <p className="text-xs text-muted-foreground">{test.organizationName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={test.status} />
                    </TableCell>
                    <TableCell className="text-center">{test.participants}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {test.created}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <DotsThreeIcon className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {test.status === "active" && (
                            <>
                              <DropdownMenuItem
                                className="text-amber-500"
                                onClick={() => handleForceFinish(test.id, test.title)}
                              >
                                <StopIcon className="w-4 h-4 mr-2" />
                                Force Stop
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          <DropdownMenuItem
                            className="text-red-500"
                            onClick={() => handleDelete(test.id, test.title)}
                          >
                            <TrashIcon className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No tests found
                  </TableCell>
                </TableRow>
              )
            ) : (
              <>
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
              </>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
