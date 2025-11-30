import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { MembersTable } from "./members-table";
import { InviteMemberForm } from "./invite-member-form";
import { PendingInvitationsList } from "./pending-invitations-list";
import { Skeleton } from "@/components/ui/skeleton";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { UserPlusIcon } from "@phosphor-icons/react/dist/csr/UserPlus";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { Badge } from "@/components/ui/badge";

interface MembersSettingsProps {
  organizationId: Id<"organization">;
}

export const MembersSettings = ({ organizationId }: MembersSettingsProps) => {
  const members = useQuery(api.organizer.organization.getOrganizationMembers, {
    organizationId,
  });
  const organizations = useQuery(api.organizer.organization.getUserOrganizations);
  const pendingInvitations = useQuery(api.organizer.invitation.getPendingInvitations, {
    organizationId,
  });

  const currentOrg = organizations?.find((org) => org._id === organizationId);
  const isOwner = currentOrg?.role === "owner";
  const canManage = isOwner || currentOrg?.role === "admin";

  if (!members || !organizations) {
    return (
      <div className="space-y-6 max-w-4xl">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Invite Members Card */}
      {canManage && (
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <UserPlusIcon className="size-4 text-emerald-600" weight="fill" />
              </div>
              <div>
                <h3 className="text-sm font-medium">Invite Team Members</h3>
                <p className="text-xs text-muted-foreground">
                  Invite new members to join your organization via email
                </p>
              </div>
            </div>
          </div>
          <div className="p-6">
            <InviteMemberForm organizationId={organizationId} />
          </div>
        </div>
      )}

      {/* Pending Invitations Card */}
      {canManage && pendingInvitations && pendingInvitations.length > 0 && (
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <EnvelopeIcon className="size-4 text-amber-600" weight="fill" />
              </div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium">Pending Invitations</h3>
                <Badge variant="secondary" className="rounded-full text-xs">
                  {pendingInvitations.length}
                </Badge>
              </div>
            </div>
          </div>
          <div className="p-4">
            <PendingInvitationsList
              invitations={pendingInvitations}
              organizationId={organizationId}
            />
          </div>
        </div>
      )}

      {/* Team Members Card */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <UsersIcon className="size-4 text-blue-600" weight="fill" />
            </div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium">Team Members</h3>
              <Badge variant="secondary" className="rounded-full text-xs">
                {members.length} {members.length === 1 ? "member" : "members"}
              </Badge>
            </div>
          </div>
        </div>
        <div className="p-4">
          <MembersTable
            members={members}
            currentOrganizationId={organizationId}
            isOwner={isOwner}
          />
        </div>
      </div>
    </div>
  );
};
