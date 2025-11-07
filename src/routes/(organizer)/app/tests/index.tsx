import CardTest from "@/components/shared/card-test";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@convex/_generated/api";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMemo, useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import DialogCreateTest from "@/components/shared/dialog-create-test";

export const Route = createFileRoute("/(organizer)/app/tests/")({
  component: RouteComponent,
});

function RouteComponent() {
  const data = useQuery(api.organizer.test.getTests);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");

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

        // Determine status
        let status = "draft";
        if (finished || (scheduledEnd && now > scheduledEnd)) {
          status = "finished";
        } else if (test.isPublished && !finished) {
          status = "active";
        } else if (scheduledStart && now < scheduledStart) {
          status = "scheduled";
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
        case "attempts":
          return (b.stats?.attemptCount || 0) - (a.stats?.attemptCount || 0);
        case "questions":
          return (b.stats?.questionCount || 0) - (a.stats?.questionCount || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [data, activeTab, searchQuery, sortBy]);

  return (
    <div>
      <div className="flex flex-row items-start justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Tests</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all your tests in one place.
          </p>
        </div>
        {data && data.length > 0 ? (
          <DialogCreateTest />
        ) : null}
      </div>
      <Tabs className="mt-6 mb-4" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
          <TabsTrigger value="draft">Draft</TabsTrigger>
          <TabsTrigger value="finished">Finished</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Search and Sort Controls */}
      {data && data.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search tests by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <ArrowUpDown className="size-4 mr-2" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recently Created</SelectItem>
              <SelectItem value="title-asc">Title (A-Z)</SelectItem>
              <SelectItem value="title-desc">Title (Z-A)</SelectItem>
              <SelectItem value="attempts">Most Attempts</SelectItem>
              <SelectItem value="questions">Most Questions</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {filteredAndSortedTests && filteredAndSortedTests.length > 0 ? (
        <div className="flex flex-col border divide-y rounded-lg overflow-clip">
          {filteredAndSortedTests.map((e) => (
            <CardTest data={e} key={e._id} />
          ))}
        </div>
      ) : null}

      {data && data.length > 0 && filteredAndSortedTests?.length === 0 ? (
        <div className="flex flex-col text-center justify-center border p-6 rounded-lg">
          <h1 className="text-lg font-medium">No {activeTab} tests</h1>
          <p className="text-muted-foreground mt-2">
            No tests match the current filter.
          </p>
        </div>
      ) : null}

      {data?.length === 0 ? (
        <div className="flex flex-col text-start justify-center border p-6 rounded-lg">
          <h1 className="text-xl font-medium">No tests yet</h1>
          <h2 className="max-w-md mt-2 text-muted-foreground mb-4">
            Create a new test to get started
          </h2>
          <DialogCreateTest buttonSize="lg" buttonClassName="w-max" />
        </div>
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
    </div>
  );
}
