import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  WandSparkles,
  FolderOpen,
  Trash2,
  Package,
} from "lucide-react";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import LoadingScreen from "@/components/shared/loading-screen";
import { useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const Route = createFileRoute("/(organizer)/app/questions/")({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: "Question Libraries | Evaly",
      },
      {
        name: "description",
        content: "Organize your questions into reusable libraries",
      },
    ],
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const questionLibraries = useQuery(api.organizer.questionLibrary.getAll);
  const deleteQuestionLibrary = useMutation(
    api.organizer.questionLibrary.deleteById
  );
  const [deletingLibraryId, setDeletingLibraryId] = useState<string | null>(
    null
  );

  const handleDeleteQuestionLibrary = async (libraryId: string) => {
    if (
      confirm(
        "Are you sure you want to delete this question library? All questions in this library will also be deleted."
      )
    ) {
      try {
        setDeletingLibraryId(libraryId);
        await deleteQuestionLibrary({ id: libraryId as Id<"questionLibrary"> });
      } catch (error) {
        console.error("Failed to delete question library:", error);
        alert("Failed to delete question library. Please try again.");
      } finally {
        setDeletingLibraryId(null);
      }
    }
  };

  const formatTags = (tags: string[]) => {
    if (!tags || tags.length === 0) return null;
    return tags.slice(0, 3).join(", ") + (tags.length > 3 ? "..." : "");
  };

  if (questionLibraries === undefined) {
    return <LoadingScreen />;
  }

  return (
    <div>
      <div className="flex flex-row items-start justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">
            Question Libraries
          </h1>
          <p className="text-muted-foreground mt-1">
            Organize your questions into reusable libraries (
            {questionLibraries.length})
          </p>
        </div>
        <div className="flex flex-row gap-2">
          <Button variant={"outline"} disabled>
            <WandSparkles /> Generate with AI
          </Button>
          <Button
            onClick={() => {
              navigate({
                to: "/app/questions/template",
                search: { mode: "bank" },
              });
            }}
          >
            Create Library
          </Button>
        </div>
      </div>
      <Tabs defaultValue="all" className="mt-6">
        <TabsList>
          <TabsTrigger value="all">
            All Libraries ({questionLibraries.length})
          </TabsTrigger>
          <TabsTrigger value="public" disabled>
            Public Libraries
          </TabsTrigger>
          <TabsTrigger value="ai-generated" disabled>
            AI Generated
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="mt-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {questionLibraries.length === 0 ? (
          <div className="col-span-full">
            <Empty className="border-2">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Package />
                </EmptyMedia>
                <EmptyTitle>No question libraries yet</EmptyTitle>
                <EmptyDescription>
                  Create your first question library to organize and reuse questions across multiple tests.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  onClick={() => {
                    navigate({
                      to: "/app/questions/template",
                      search: { mode: "bank" },
                    });
                  }}
                  size="lg"
                >
                  Create Question Library
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        ) : (
          questionLibraries.map((library) => {
            return (
              <Card
                key={library._id}
                className="hover:border-primary/30 group relative cursor-pointer transition-colors"
                onClick={() => {
                  navigate({
                    to: "/app/questions/library",
                    search: { bankId: library._id },
                  });
                }}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FolderOpen className="h-5 w-5 text-primary" />
                        {library.title}
                      </CardTitle>
                      {library.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {library.description.length > 80
                            ? library.description.substring(0, 80) + "..."
                            : library.description}
                        </p>
                      )}
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDeleteQuestionLibrary(library._id);
                        }}
                        disabled={deletingLibraryId === library._id}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge variant="secondary">
                      {library.questionCount} questions
                    </Badge>
                    {library.isPublic && (
                      <Badge variant="outline">Public</Badge>
                    )}
                    {formatTags(library.tags || []) && (
                      <Badge variant="outline">
                        {formatTags(library.tags || [])}
                      </Badge>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">
                      Created {dayjs(library._creationTime).fromNow()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
