import TableTest from "@/components/shared/table-test";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { api } from "@convex/_generated/api";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMemo } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { ArrowsDownUpIcon } from "@phosphor-icons/react/dist/csr/ArrowsDownUp";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { FunnelIcon } from "@phosphor-icons/react/dist/csr/Funnel";
import DialogCreateTest from "@/components/shared/dialog-create-test";
import { z } from "zod";

const testsSearchSchema = z.object({
  tab: z.enum(["all", "active", "scheduled", "draft", "finished"]).optional().default("all"),
  search: z.string().optional().default(""),
  sort: z.enum(["recent", "title-asc", "title-desc", "sections"]).optional().default("recent"),
});

export const Route = createFileRoute("/(organizer)/app/tests/")({
  component: RouteComponent,
  validateSearch: testsSearchSchema,
  head: () => ({
    meta: [
      {
        title: "Tests | Evaly",
      },
      {
        name: "description",
        content: "Manage and monitor all your tests in one place",
      },
    ],
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const { tab: activeTab, search: searchQuery, sort: sortBy } = Route.useSearch();
  const data = useQuery(api.organizer.test.getTests);

  const setActiveTab = (tab: string) => {
    navigate({ to: ".", search: { tab: tab as any, search: searchQuery, sort: sortBy } });
  };

  const setSearchQuery = (search: string) => {
    navigate({ to: ".", search: { tab: activeTab, search, sort: sortBy } });
  };

  const setSortBy = (sort: string) => {
    navigate({ to: ".", search: { tab: activeTab, search: searchQuery, sort: sort as any } });
  };

  const filteredAndSortedTests = useMemo(() => {
    if (!data) return data;

    let result = [...data];

    // Apply status filter
    if (activeTab !== "all") {
      result = result.filter((test) => {
        const now = Date.now();
        const scheduledStart = test.scheduledStartAt;
        const scheduledEnd = test.scheduledEndAt;
        const finished = test.finishedAt;

        // Determine status (same logic as table-test.tsx)
        let status = "draft";
        if (finished || (scheduledEnd && now > scheduledEnd)) {
          status = "finished";
        } else if (test.isPublished && scheduledStart && scheduledStart > now) {
          status = "scheduled";
        } else if (test.isPublished && (!scheduledStart || scheduledStart <= now)) {
          status = "active";
        }

        return status === activeTab;
      });
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((test) => {
        const title = (test.title || "").toLowerCase();
        const description = (test.description || "").toLowerCase();
        return title.includes(query) || description.includes(query);
      });
    }

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "recent":
          return b._creationTime - a._creationTime;
        case "title-asc":
          return (a.title || "Untitled Test").localeCompare(b.title || "Untitled Test");
        case "title-desc":
          return (b.title || "Untitled Test").localeCompare(a.title || "Untitled Test");
        case "sections":
          return (b.stats?.sectionCount || 0) - (a.stats?.sectionCount || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [data, activeTab, searchQuery, sortBy]);

  return (
    <>
      <div className="flex flex-row items-start justify-between">
          <h1 className="text-2xl font-medium tracking-tight">Tests</h1>
        {data && data.length > 0 ? (
          <DialogCreateTest />
        ) : null}
      </div>

      {/* Tabs, Search, and Sort Controls on same level */}
      {data && data.length > 0 && (
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mt-6 mb-4">
          {/* Tabs on the left */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
              <TabsTrigger value="draft">Draft</TabsTrigger>
              <TabsTrigger value="finished">Finished</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search and Sort on the right */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-[300px]">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search tests by title or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <ArrowsDownUpIcon className="size-4 mr-2" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recently Created</SelectItem>
                <SelectItem value="title-asc">Title (A-Z)</SelectItem>
                <SelectItem value="title-desc">Title (Z-A)</SelectItem>
                <SelectItem value="sections">Most Sections</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Show tabs separately when no data yet */}
      {data && data.length === 0 && (
        <Tabs className="mt-6 mb-4" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
            <TabsTrigger value="finished">Finished</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {filteredAndSortedTests && filteredAndSortedTests.length > 0 ? (
        <div className="border rounded-md overflow-hidden bg-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-secondary bg-secondary">
                <TableHead className="font-medium pl-4">Title</TableHead>
                <TableHead className="font-medium">Status</TableHead>
                <TableHead className="font-medium">Schedule</TableHead>
                <TableHead className="font-medium">Access</TableHead>
                <TableHead className="text-center font-medium">Sections</TableHead>
                <TableHead className="text-center font-medium">Duration</TableHead>
                <TableHead className="text-right font-medium pr-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedTests.map((test) => (
                <TableTest data={test} key={test._id} />
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}

      {data && data.length > 0 && filteredAndSortedTests?.length === 0 ? (
        <Empty className="border-2">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FunnelIcon />
            </EmptyMedia>
            <EmptyTitle>No {activeTab === "all" ? "" : activeTab} tests found</EmptyTitle>
            <EmptyDescription>
              {searchQuery.trim()
                ? "Try adjusting your search or filter criteria."
                : `No tests match the ${activeTab} filter.`
              }
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {data?.length === 0 ? (
        <Empty className="border-2">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle>No tests yet</EmptyTitle>
            <EmptyDescription>
              Create your first test to start evaluating participants.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <DialogCreateTest buttonSize="lg" />
          </EmptyContent>
        </Empty>
      ) : null}

      {/* Loading */}
      {data === undefined ? (
        <div className="flex flex-col min-h-dvh gap-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full " />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : null}
    </>
  );
}
