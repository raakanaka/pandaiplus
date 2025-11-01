"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { MembersTable } from "./members-table";
import { InviteMemberForm } from "./invite-member-form";
import { PendingInvitationsList } from "./pending-invitations-list";
import { Skeleton } from "@/components/ui/skeleton";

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
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-96 mt-2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Invite Members Card */}
      {canManage && (
        <Card>
          <CardHeader>
            <CardTitle>Invite Team Members</CardTitle>
            <CardDescription>
              Invite new members to join your organization via email
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InviteMemberForm organizationId={organizationId} />
          </CardContent>
        </Card>
      )}

      {/* Pending Invitations Card */}
      {canManage && pendingInvitations && pendingInvitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Invitations</CardTitle>
            <CardDescription>
              Manage pending invitations sent to new members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PendingInvitationsList
              invitations={pendingInvitations}
              organizationId={organizationId}
            />
          </CardContent>
        </Card>
      )}

      {/* Team Members Card */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            {members.length} {members.length === 1 ? "member" : "members"} in your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MembersTable
            members={members}
            currentOrganizationId={organizationId}
            isOwner={isOwner}
          />
        </CardContent>
      </Card>
    </div>
  );
};
