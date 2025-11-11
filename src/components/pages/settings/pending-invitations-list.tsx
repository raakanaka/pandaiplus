;

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { ArrowClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowClockwise";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { formatDistanceToNow } from "date-fns";
import { ConvexError } from "convex/values";

interface Invitation {
  _id: Id<"organizationInvitation">;
  email: string;
  role: "owner" | "admin";
  token: string;
  createdAt: number;
  expiresAt: number;
  status: string;
  inviter: {
    name: string;
    email: string | undefined;
  };
  isExpired: boolean;
}

interface PendingInvitationsListProps {
  invitations: Invitation[];
  organizationId: Id<"organization">;
}

export const PendingInvitationsList = ({
  invitations,
}: PendingInvitationsListProps) => {
  const revokeInvitation = useMutation(api.organizer.invitation.revokeInvitation);
  const resendInvitation = useMutation(api.organizer.invitation.resendInvitation);

  const handleRevoke = async (invitationId: Id<"organizationInvitation">) => {
    try {
      await revokeInvitation({ invitationId });
      toast.success("Invitation revoked");
    } catch (error) {
      const errorMessage =
        error instanceof ConvexError
          ? (error.data as { message: string }).message
          : "Failed to revoke invitation";
      toast.error(errorMessage);
      console.error("Error revoking invitation:", error);
    }
  };

  const handleResend = async (invitationId: Id<"organizationInvitation">, email: string) => {
    try {
      await resendInvitation({ invitationId });
      toast.success(`Invitation resent to ${email}`);
    } catch (error) {
      const errorMessage =
        error instanceof ConvexError
          ? (error.data as { message: string }).message
          : "Failed to resend invitation";
      toast.error(errorMessage);
      console.error("Error resending invitation:", error);
    }
  };

  const handleCopyLink = (token: string) => {
    const inviteUrl = `${window.location.origin}/invite/${token}`;
    navigator.clipboard.writeText(inviteUrl);
    toast.success("Invite link copied to clipboard");
  };

  if (invitations.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <EnvelopeIcon className="size-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No pending invitations</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Sent</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invitations.map((invitation) => (
            <TableRow key={invitation._id}>
              <TableCell className="font-medium">{invitation.email}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="capitalize">
                  {invitation.role}
                </Badge>
              </TableCell>
              <TableCell>
                {invitation.isExpired ? (
                  <Badge variant="destructive" className="gap-1">
                    <ClockIcon className="size-3" />
                    Expired
                  </Badge>
                ) : (
                  <Badge variant="outline" className="gap-1">
                    <ClockIcon className="size-3" />
                    Expires{" "}
                    {formatDistanceToNow(invitation.expiresAt, {
                      addSuffix: true,
                    })}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatDistanceToNow(invitation.createdAt, { addSuffix: true })}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <DotsThreeIcon className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleCopyLink(invitation.token)}>
                      <EnvelopeIcon className="size-4 mr-2" />
                      Copy Invite Link
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleResend(invitation._id, invitation.email)}
                    >
                      <ArrowClockwiseIcon className="size-4 mr-2" />
                      Resend Invitation
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleRevoke(invitation._id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <XIcon className="size-4 mr-2" />
                      Revoke
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
