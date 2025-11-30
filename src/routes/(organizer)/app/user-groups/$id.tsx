import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { useState, useEffect, useCallback } from "react";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useEmailValidation } from "@/hooks/useEmailValidation";
import { GroupNameForm } from "@/components/pages/user-groups/group-name-form";
import { BulkAddDialog } from "@/components/pages/user-groups/bulk-add-dialog";
import { MembersTable } from "@/components/pages/user-groups/members-table";
import LayoutTransition from "@/components/layout/layout-transition";

export const Route = createFileRoute("/(organizer)/app/user-groups/$id")({
  component: ()=> (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Edit User Group | Evaly",
      },
      {
        name: "description",
        content: "Manage members and settings for your user group",
      },
    ],
  }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  const group = useQuery(api.organizer.userGroup.getUserGroupById, {
    userGroupId: id as Id<"userGroup">,
  });

  // Mutations
  const updateGroupName = useMutation(api.organizer.userGroup.updateUserGroup);
  const addMembersToGroup = useMutation(
    api.organizer.userGroup.addMembersToUserGroup
  );
  const removeMemberFromGroup = useMutation(
    api.organizer.userGroup.removeMemberFromUserGroup
  );
  const updateMemberEmailMutation = useMutation(
    api.organizer.userGroup.updateMemberEmail
  );

  // Hooks
  const { validateEmail, validateBulkEmails } = useEmailValidation();

  // Local state
  const [groupName, setGroupName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);

  // Sync group name from server
  useEffect(() => {
    if (group) {
      setGroupName(group.name);
    }
  }, [group]);

  // Handlers
  const handleSaveGroupName = useCallback(async () => {
    if (!groupName.trim() || !id || !group) return;

    if (groupName.trim() === group.name) {
      toast.info("No changes to save");
      return;
    }

    setIsSavingName(true);
    try {
      await updateGroupName({
        userGroupId: id as Id<"userGroup">,
        name: groupName,
        members: group.members,
      });
      toast.success("Group name updated");
    } catch (error) {
      toast.error("Failed to update group name");
      console.error(error);
    } finally {
      setIsSavingName(false);
    }
  }, [groupName, id, group, updateGroupName]);

  const handleAddMembers = useCallback(
    async (emails: string[]) => {
      if (!id) return;

      const results = await addMembersToGroup({
        userGroupId: id as Id<"userGroup">,
        emails,
      });

      const added = results.filter((r) => r.status === "added").length;
      const restored = results.filter((r) => r.status === "restored").length;
      const duplicates = results.filter((r) => r.status === "duplicate").length;

      if (added > 0 || restored > 0) {
        toast.success(
          `${added + restored} member${added + restored !== 1 ? "s" : ""} added successfully`
        );
      }
      if (duplicates > 0) {
        toast.info(
          `${duplicates} email${duplicates !== 1 ? "s were" : " was"} already in the group`
        );
      }
    },
    [id, addMembersToGroup]
  );

  const handleRemoveMember = useCallback(
    async (email: string) => {
      if (!id) return;

      try {
        await removeMemberFromGroup({
          userGroupId: id as Id<"userGroup">,
          email,
        });
        toast.success("Member removed");
      } catch (error) {
        toast.error("Failed to remove member");
        console.error(error);
      }
    },
    [id, removeMemberFromGroup]
  );

  const handleUpdateMemberEmail = useCallback(
    async (oldEmail: string, newEmail: string) => {
      if (!id) return;

      try {
        await updateMemberEmailMutation({
          userGroupId: id as Id<"userGroup">,
          oldEmail,
          newEmail,
        });
        toast.success("Email updated");
      } catch (error) {
        toast.error("Failed to update email");
        console.error(error);
        throw error; // Re-throw so MembersTable can handle it
      }
    },
    [id, updateMemberEmailMutation]
  );

  // Loading state
  if (group === undefined) {
    return (
      <div className="space-y-6 w-full max-w-2xl mx-auto">
        <div className="flex items-start justify-between">
          <div>
            <Link to="/app/user-groups">
              <Button variant="ghost" size="sm" className="-ml-3 mb-2">
                <ArrowLeftIcon className="size-4" />
                Back
              </Button>
            </Link>
            <h1 className="text-2xl font-medium tracking-tight">Edit Group</h1>
          </div>
        </div>
        <Skeleton className="h-20" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  // Group not found
  if (group === null) {
    return (
      <div className="flex flex-col items-center justify-center py-12 max-w-2xl mx-auto">
        <h2 className="text-lg font-medium">Group not found</h2>
        <p className="text-muted-foreground mt-2">
          This group doesn't exist or has been deleted.
        </p>
        <Link to="/app/user-groups">
          <Button className="mt-4" variant="outline">
            <ArrowLeftIcon className="size-4" />
            Back
          </Button>
        </Link>
      </div>
    );
  }

  const members = group.members || [];

  return (
    <div className="space-y-6 w-full max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link to="/app/user-groups">
            <Button variant="ghost" size="sm" className="-ml-3 mb-2">
              <ArrowLeftIcon className="size-4" />
              Back
            </Button>
          </Link>
          <h1 className="text-2xl font-medium tracking-tight">Edit Group</h1>
        </div>
      </div>

      {/* Group Name Form */}
      <GroupNameForm
        groupName={groupName}
        originalName={group.name}
        isSaving={isSavingName}
        onNameChange={setGroupName}
        onSave={handleSaveGroupName}
      />

      {/* Members Section */}
      <div className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-medium">Members</h2>
            <p className="text-sm text-muted-foreground">
              Manage participants in this group
            </p>
          </div>
          {/* Add Member Controls */}
          <div className="flex items-center gap-2 justify-end">
            <Input
              type="search"
              placeholder="Search members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-xs"
            />
            <BulkAddDialog
              existingEmails={members}
              onAddMembers={handleAddMembers}
              validateBulkEmails={validateBulkEmails}
            />
          </div>
        </div>

        {/* Members Table */}
        <MembersTable
          members={members}
          searchQuery={searchQuery}
          onRemove={handleRemoveMember}
          onUpdateEmail={handleUpdateMemberEmail}
          validateEmail={validateEmail}
        />
      </div>
    </div>
  );
}
