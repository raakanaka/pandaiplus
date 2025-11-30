import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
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
import { debounce } from "@tanstack/react-pacer";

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
          <Button variant={"outline"} onClick={() => navigate({ to: "/app/questions/create/import" })}>
            <MagicWandIcon /> Import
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
      ) : questionLibraries.length === 0 ? (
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
              >
                Create Question Bank
              </Button>
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <div className="border rounded-lg overflow-clip">
          <Table>
            <TableHeader className="bg-muted overflow-clip">
              <TableRow className="">
                <TableHead className="pl-4">Bank Name</TableHead>
                <TableHead>Questions</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[50px] pr-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questionLibraries.map((library) => (
                <TableRow
                  key={library._id}
                  className="cursor-pointer"
                  onClick={() => {
                    navigate({
                      to: "/app/questions/$id",
                      params: { id: library._id },
                    });
                  }}
                >
                  <TableCell className="font-medium pl-4">
                    <div className="flex items-center gap-2">
                      <FolderOpenIcon className="h-4 w-4 text-primary flex-shrink-0" />
                      <span className="truncate max-w-[400px]">{library.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {library.questionCount}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {dayjs(library._creationTime).fromNow()}
                  </TableCell>
                  <TableCell className="pr-4">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteQuestionLibrary(library._id);
                      }}
                      disabled={deletingLibraryId === library._id}
                    >
                      <TrashIcon className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
