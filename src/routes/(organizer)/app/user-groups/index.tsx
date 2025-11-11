import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute('/(organizer)/app/user-groups/')({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: "User Groups | Evaly",
      },
      {
        name: "description",
        content: "Create and manage reusable groups for your tests",
      },
    ],
  }),
})

function RouteComponent() {
  const groups = useQuery(api.organizer.userGroup.getUserGroups);
  const deleteGroup = useMutation(api.organizer.userGroup.deleteUserGroup);
  const [groupToDelete, setGroupToDelete] = useState<{ id: Id<"userGroup">; name: string } | null>(null);

  const handleDeleteGroup = async () => {
    if (!groupToDelete) return;

    try {
      await deleteGroup({ userGroupId: groupToDelete.id });
      toast.success("Group deleted successfully");
      setGroupToDelete(null);
    } catch (error) {
      toast.error("Failed to delete group");
      console.error(error);
    }
  };

  // Loading state
  if (groups === undefined) {
    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">User Groups</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage reusable groups for your tests
            </p>
          </div>
          <Link to="/app/user-groups/create">
            <Button>
              Create Group
            </Button>
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">User Groups</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage reusable groups for your tests
          </p>
        </div>

        <Link to="/app/user-groups/create">
          <Button>
            Create Group
          </Button>
        </Link>
      </div>

      {/* Groups List */}
      {groups.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link key={group._id} to="/app/user-groups/$id" params={{ id: group._id }}>
              <Card className="cursor-pointer hover:border-primary/50 transition-colors h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{group.name}</CardTitle>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setGroupToDelete({ id: group._id, name: group.name });
                      }}
                    >
                      <TrashIcon className="size-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm">
                    <UsersIcon className="size-4 text-muted-foreground" />
                    <span className="font-medium">{group.memberCount}</span>
                    <span className="text-muted-foreground">
                      member{group.memberCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Empty className="border-2">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersIcon />
            </EmptyMedia>
            <EmptyTitle>No user groups yet</EmptyTitle>
            <EmptyDescription>
              Create groups to organize participants and assign them to tests more efficiently.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link to="/app/user-groups/create">
              <Button size="lg">
                Create Your First Group
              </Button>
            </Link>
          </EmptyContent>
        </Empty>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!groupToDelete} onOpenChange={(open) => !open && setGroupToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User Group</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{groupToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGroup}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
