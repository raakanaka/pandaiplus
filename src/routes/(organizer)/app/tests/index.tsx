import CardTest from "@/components/shared/card-test";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@convex/_generated/api";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/(organizer)/app/tests/")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const data = useQuery(api.organizer.test.getTests);
  const [activeTab, setActiveTab] = useState("all");
  
  const filteredTests = useMemo(() => {
    if (!data || activeTab === "all") return data;
    
    return data.filter((test) => {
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
  }, [data, activeTab]);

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
          <Button onClick={() => navigate({ to: "/app/tests/create" })}>
            <Plus className="size-4" />
            Create Test
          </Button>
        ) : null}
      </div>
      <Tabs className="dashboard-margin mb-2" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
          <TabsTrigger value="draft">Draft</TabsTrigger>
          <TabsTrigger value="finished">Finished</TabsTrigger>
        </TabsList>
      </Tabs>

      {filteredTests && filteredTests.length > 0 ? (
        <div className="flex flex-col border divide-y rounded-lg overflow-clip">
          {filteredTests.map((e) => (
            <CardTest data={e} key={e._id} />
          ))}
        </div>
      ) : null}
      
      {data && data.length > 0 && filteredTests?.length === 0 ? (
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
          <Button onClick={() => navigate({ to: "/app/tests/create" })}>
            <Plus className="size-4" />
            Create Test
          </Button>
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
