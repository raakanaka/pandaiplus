import TableTest from "@/components/shared/table-test";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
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
} from "@/components/ui/empty";
import { api } from "@convex/_generated/api";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { usePaginatedQuery } from "convex-helpers/react/cache";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { ArrowsDownUpIcon } from "@phosphor-icons/react/dist/csr/ArrowsDownUp";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { FunnelIcon } from "@phosphor-icons/react/dist/csr/Funnel";
import DialogCreateTest from "@/components/shared/dialog-create-test";
import { z } from "zod";
import LayoutTransition from "@/components/layout/layout-transition";
import { fallback, zodValidator } from "@tanstack/zod-adapter";

const testsSearchSchema = z.object({
  tab: fallback(z.enum(["all", "active", "scheduled", "draft", "finished"]), "all").default("all"),
  search: fallback(z.string(), "").default(""),
  sort: fallback(z.enum(["recent", "title-asc", "title-desc", "sections"]), "recent").default("recent"),
});

export const Route = createFileRoute("/(organizer)/app/tests/")({
  component: () => (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  validateSearch: zodValidator(testsSearchSchema),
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
  const {
    tab: activeTab,
    search: searchQuery,
    sort: sortBy,
  } = Route.useSearch();
  const { results, status, loadMore } = usePaginatedQuery(
    api.organizer.test.getTests,
    {
      status: activeTab,
      search: searchQuery,
      sort: sortBy,
    },
    { initialNumItems: 20 }
  );

  const setActiveTab = (tab: string) => {
    navigate({
      to: ".",
      search: { tab, search: searchQuery, sort: sortBy },
    });
  };

  const setSearchQuery = (search: string) => {
    navigate({ to: ".", search: { tab: activeTab, search, sort: sortBy } });
  };

  const setSortBy = (sort: string) => {
    navigate({
      to: ".",
      search: { tab: activeTab, search: searchQuery, sort },
    });
  };

  const isLoading = status === "LoadingFirstPage";
  const isEmptyState =
    results?.length === 0 && activeTab === "all" && !searchQuery;

  return (
    <div className="min-h-dvh">
      {/* Header - Always visible */}
      <div className="flex flex-row items-center justify-between">
        <h1 className="text-2xl font-medium tracking-tight">Tests</h1>
        <DialogCreateTest buttonSize="sm" buttonClassName="shrink-0" />
      </div>

      {/* Controls - Always visible */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mt-6 mb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
            <TabsTrigger value="finished">Finished</TabsTrigger>
          </TabsList>
        </Tabs>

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

      {/* Table - Always visible */}
      <div className="border rounded-md overflow-hidden bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-secondary bg-secondary">
              <TableHead
                className="font-medium pl-6"
                style={{ width: "300px" }}
              >
                Title
              </TableHead>
              <TableHead className="font-medium" style={{ width: "100px" }}>
                Status
              </TableHead>
              <TableHead className="font-medium" style={{ width: "200px" }}>
                Schedule
              </TableHead>
              <TableHead className="font-medium" style={{ width: "100px" }}>
                Access
              </TableHead>
              <TableHead
                className="text-center font-medium"
                style={{ width: "100px" }}
              >
                Sections
              </TableHead>
              <TableHead
                className="text-center font-medium"
                style={{ width: "100px" }}
              >
                Duration
              </TableHead>
              <TableHead
                className="text-right font-medium pr-6"
                style={{ width: "100px" }}
              >
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Loading state */}
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="py-4 pl-6">
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                  <TableCell className="py-4">
                    <Skeleton className="h-5 w-16" />
                  </TableCell>
                  <TableCell className="py-4">
                    <Skeleton className="h-5 w-24" />
                  </TableCell>
                  <TableCell className="py-4">
                    <Skeleton className="h-5 w-16" />
                  </TableCell>
                  <TableCell className="text-center py-4">
                    <Skeleton className="h-5 w-8 mx-auto" />
                  </TableCell>
                  <TableCell className="text-center py-4">
                    <Skeleton className="h-5 w-12 mx-auto" />
                  </TableCell>
                  <TableCell className="text-right py-4 pr-6">
                    <Skeleton className="h-5 w-8 ml-auto" />
                  </TableCell>
                </TableRow>
              ))}

            {/* Data rows */}
            {!isLoading &&
              results &&
              results.length > 0 &&
              results.map((test) => <TableTest data={test} key={test._id} />)}

            {/* Empty state */}
            {!isLoading && results?.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-64">
                  {isEmptyState ? (
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <FileTextIcon />
                        </EmptyMedia>
                        <EmptyTitle>No tests yet</EmptyTitle>
                        <EmptyDescription>
                          Create your first test to start evaluating
                          participants.
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <FunnelIcon />
                        </EmptyMedia>
                        <EmptyTitle>
                          No {activeTab === "all" ? "" : activeTab} tests found
                        </EmptyTitle>
                        <EmptyDescription>
                          {searchQuery.trim()
                            ? "Try adjusting your search or filter criteria."
                            : `No tests match the ${activeTab} filter.`}
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Load More */}
      {!isLoading &&
        results &&
        results.length > 0 &&
        (status === "CanLoadMore" || status === "LoadingMore") && (
          <div className="flex justify-center mt-6">
            <Button
              onClick={() => loadMore(20)}
              variant="outline"
              disabled={status === "LoadingMore"}
            >
              {status === "LoadingMore" ? "Loading..." : "Load More"}
            </Button>
          </div>
        )}
    </div>
  );
}
