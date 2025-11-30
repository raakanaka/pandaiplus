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
import { LinkIcon } from "@phosphor-icons/react/dist/csr/Link";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { formatDistanceToNow } from "date-fns";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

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
  const { handleError } = useConvexErrorHandler();
  const revokeInvitation = useMutation(api.organizer.invitation.revokeInvitation);
  const resendInvitation = useMutation(api.organizer.invitation.resendInvitation);

  const handleRevoke = async (invitationId: Id<"organizationInvitation">) => {
    try {
      await revokeInvitation({ invitationId });
      toast.success("Invitation revoked");
    } catch (error) {
      handleError(error);
    }
  };

  const handleResend = async (invitationId: Id<"organizationInvitation">, email: string) => {
    try {
      await resendInvitation({ invitationId });
      toast.success(`Invitation resent to ${email}`);
    } catch (error) {
      handleError(error);
    }
  };

  const handleCopyLink = (token: string) => {
    const inviteUrl = `${window.location.origin}/invite/${token}`;
    navigator.clipboard.writeText(inviteUrl);
    toast.success("Invite link copied to clipboard");
  };

  if (invitations.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="size-12 rounded-xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
          <EnvelopeIcon className="size-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">No pending invitations</p>
        <p className="text-xs text-muted-foreground mt-1">
          Invitations you send will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border overflow-hidden">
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
                <Badge className="capitalize rounded-full bg-secondary text-secondary-foreground">
                  {invitation.role}
                </Badge>
              </TableCell>
              <TableCell>
                {invitation.isExpired ? (
                  <Badge className="gap-1.5 rounded-full bg-red-500/10 text-red-600">
                    <ClockIcon className="size-3" weight="fill" />
                    Expired
                  </Badge>
                ) : (
                  <Badge className="gap-1.5 rounded-full bg-emerald-500/10 text-emerald-600">
                    <ClockIcon className="size-3" weight="fill" />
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
                      <LinkIcon className="size-4 mr-2" />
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
