import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { MagicWandIcon } from "@phosphor-icons/react/dist/csr/MagicWand";
import { FolderOpenIcon } from "@phosphor-icons/react/dist/csr/FolderOpen";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { PackageIcon } from "@phosphor-icons/react/dist/csr/Package";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import LoadingScreen from "@/components/shared/loading-screen";
import { useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import LayoutTransition from "@/components/layout/layout-transition";
import { Input } from "@/components/ui/input";
import { debounce, useDebouncedCallback } from "@tanstack/react-pacer";

dayjs.extend(relativeTime);

export const Route = createFileRoute("/(organizer)/app/questions/")({
  component: ()=> (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Question Banks | Evaly",
      },
      {
        name: "description",
      },
    ],
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  
  const debouncedSearch = debounce(
    (searchTerm: string) => setDebouncedSearchQuery(searchTerm),
    {
      wait: 500, // Wait 500ms after last keystroke
    }
  )

  const questionLibraries = useQuery(api.organizer.questionLibrary.getAll, {
    searchQuery: debouncedSearchQuery || undefined,
  });
  const deleteQuestionLibrary = useMutation(
    api.organizer.questionLibrary.deleteById
  );
  const [deletingLibraryId, setDeletingLibraryId] = useState<string | null>(
    null
  );

  const handleDeleteQuestionLibrary = async (libraryId: string) => {
    if (
      confirm(
        "Are you sure you want to delete this question bank? All questions in this bank will also be deleted."
      )
    ) {
      try {
        setDeletingLibraryId(libraryId);
        await deleteQuestionLibrary({ id: libraryId as Id<"questionLibrary"> });
      } catch (error) {
        console.error("Failed to delete question bank:", error);
        alert("Failed to delete question bank. Please try again.");
      } finally {
        setDeletingLibraryId(null);
      }
    }
  };

  const formatTags = (tags: string[]) => {
    if (!tags || tags.length === 0) return null;
    return tags.slice(0, 3).join(", ") + (tags.length > 3 ? "..." : "");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">
          Question Banks
        </h1>
      </div>

      {/* Search and Action Buttons */}
      <div className="flex flex-row items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by title, description, or question text..."
            onChange={(e) => {
              debouncedSearch(e.target.value.trim());
            }}
            className="pl-9"
          />
        </div>
        <div className="flex flex-row gap-2 ml-auto">
          <Button variant={"outline"} disabled>
            <MagicWandIcon /> Generate with AI
          </Button>
          <Button
            onClick={() => {
              navigate({
                to: "/app/questions/create",
              });
            }}
          >
            Create Bank
          </Button>
        </div>
      </div>

      {/* List Content */}
      {questionLibraries === undefined ? (
        <LoadingScreen />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {questionLibraries.length === 0 ? (
          <div className="col-span-full">
            <Empty className="border-2">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  {debouncedSearchQuery ? <MagnifyingGlassIcon /> : <PackageIcon />}
                </EmptyMedia>
                <EmptyTitle>
                  {debouncedSearchQuery ? "No results found" : "No question banks yet"}
                </EmptyTitle>
                <EmptyDescription>
                  {debouncedSearchQuery
                    ? `No question banks match "${debouncedSearchQuery}". Try a different search term.`
                    : "Create your first question bank to organize and reuse questions across multiple tests."}
                </EmptyDescription>
              </EmptyHeader>
              {!debouncedSearchQuery && (
                <EmptyContent>
                  <Button
                    onClick={() => {
                      navigate({
                        to: "/app/questions/create",
                      });
                    }}
                    size="lg"
                  >
                    Create Question Bank
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          </div>
        ) : (
          questionLibraries.map((library) => {
            return (
              <Link
                key={library._id}
                to="/app/questions/$id"
                params={{ id: library._id }}
              >
                <Card className="hover:border-primary/30 group relative cursor-pointer transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FolderOpenIcon className="h-5 w-5 text-primary" />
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
                          <TrashIcon className="h-4 w-4 text-destructive" />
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
              </Link>
            );
          })
        )}
        </div>
      )}
    </div>
  );
}
