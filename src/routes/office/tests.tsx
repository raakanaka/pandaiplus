import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";

export const Route = createFileRoute("/office/tests")({
  component: TestsPage,
});

// Mock data
const tests = [
  { id: "1", title: "JavaScript Fundamentals", organization: "Acme Corp", status: "active", participants: 45, created: "Feb 10, 2024" },
  { id: "2", title: "React Advanced Concepts", organization: "TechStart", status: "draft", participants: 0, created: "Feb 12, 2024" },
  { id: "3", title: "Python Basics Quiz", organization: "EduLearn Academy", status: "finished", participants: 234, created: "Jan 15, 2024" },
  { id: "4", title: "Medical Terminology", organization: "HealthPlus", status: "active", participants: 89, created: "Feb 8, 2024" },
  { id: "5", title: "Startup Culture Assessment", organization: "StartupXYZ", status: "scheduled", participants: 0, created: "Feb 14, 2024" },
  { id: "6", title: "Financial Analysis Exam", organization: "Global Finance", status: "active", participants: 156, created: "Feb 5, 2024" },
  { id: "7", title: "Design Thinking Workshop", organization: "Creative Agency", status: "finished", participants: 28, created: "Jan 20, 2024" },
  { id: "8", title: "Data Science Fundamentals", organization: "Data Solutions", status: "draft", participants: 0, created: "Feb 13, 2024" },
  { id: "9", title: "Teacher Certification Exam", organization: "Smart Education", status: "scheduled", participants: 0, created: "Feb 11, 2024" },
  { id: "10", title: "Innovation Challenge", organization: "Innovation Hub", status: "active", participants: 67, created: "Feb 1, 2024" },
  { id: "11", title: "Onboarding Quiz", organization: "Acme Corp", status: "finished", participants: 120, created: "Dec 10, 2023" },
  { id: "12", title: "Security Awareness", organization: "Global Finance", status: "active", participants: 89, created: "Feb 9, 2024" },
];

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { variant: "default" | "secondary" | "outline"; className?: string }> = {
    draft: { variant: "secondary" },
    active: { variant: "default", className: "bg-green-500 hover:bg-green-500/90" },
    scheduled: { variant: "outline", className: "border-blue-500 text-blue-500" },
    finished: { variant: "outline" },
  };

  const { variant, className } = config[status] || { variant: "secondary" as const };

  return (
    <Badge variant={variant} className={className}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

function TestsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredTests = tests.filter((test) => {
    const matchesSearch =
      test.title.toLowerCase().includes(search.toLowerCase()) ||
      test.organization.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || test.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Tests</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View all tests across the platform
        </p>
      </div>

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
            <Tabs value={statusFilter} onValueChange={setStatusFilter}>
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
            {filteredTests.map((test) => (
              <TableRow key={test.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{test.title}</p>
                    <p className="text-xs text-muted-foreground">{test.organization}</p>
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
                      <DropdownMenuItem>
                        <ArrowSquareOutIcon className="w-4 h-4 mr-2" />
                        Open in App
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <EyeIcon className="w-4 h-4 mr-2" />
                        View Results
                      </DropdownMenuItem>
                      {test.status === "active" && (
                        <DropdownMenuItem className="text-amber-500">
                          <StopIcon className="w-4 h-4 mr-2" />
                          Force Stop
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem className="text-red-500">
                        <TrashIcon className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {filteredTests.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            No tests found
          </div>
        )}
      </div>
    </div>
  );
}
