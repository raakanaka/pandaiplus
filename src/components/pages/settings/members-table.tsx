;

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useState } from "react";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { ShieldIcon } from "@phosphor-icons/react/dist/csr/Shield";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { formatDistanceToNow } from "date-fns";
import { Image } from "@/components/ui/image";
import { ConvexError } from "convex/values";

interface Member {
  organizerId: Id<"organizer">;
  userId: Id<"users">;
  name: string | undefined;
  email: string | undefined;
  image: string | undefined;
  role: "owner" | "admin";
  joinedAt: number;
}

interface MembersTableProps {
  members: Member[];
  currentOrganizationId: Id<"organization">;
  isOwner: boolean;
}

export const MembersTable = ({
  members,
  isOwner,
}: MembersTableProps) => {
  const removeOrganizationMember = useMutation(api.organizer.organization.removeOrganizationMember);
  const updateMemberRole = useMutation(api.organizer.organization.updateMemberRole);

  const [memberToRemove, setMemberToRemove] = useState<Member | null>(null);
  const [memberToChangeRole, setMemberToChangeRole] = useState<{
    member: Member;
    newRole: "owner" | "admin";
  } | null>(null);

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;

    try {
      await removeOrganizationMember({ organizerId: memberToRemove.organizerId });
      toast.success("Member removed successfully");
      setMemberToRemove(null);
    } catch (error) {
      const errorMessage =
        error instanceof ConvexError
          ? (error.data as { message: string }).message
          : error instanceof Error
          ? error.message
          : "Failed to remove member";
      toast.error(errorMessage);
      console.error("Error removing member:", error);
    }
  };

  const handleChangeRole = async () => {
    if (!memberToChangeRole) return;

    try {
      await updateMemberRole({
        organizerId: memberToChangeRole.member.organizerId,
        newRole: memberToChangeRole.newRole,
      });
      toast.success(`Member role changed to ${memberToChangeRole.newRole}`);
      setMemberToChangeRole(null);
    } catch (error) {
      const errorMessage =
        error instanceof ConvexError
          ? (error.data as { message: string }).message
          : error instanceof Error
          ? error.message
          : "Failed to change member role";
      toast.error(errorMessage);
      console.error("Error changing role:", error);
    }
  };

  if (members.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No members found</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              {isOwner && <TableHead className="w-[50px]"></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => (
              <TableRow key={member.organizerId}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      {member.image ? (
                        <AvatarImage src={member.image} asChild>
                          <Image
                            src={member.image}
                            alt={member.name || "Member"}
                            width={50}
                            height={50}
                            className="rounded-full"
                          />
                        </AvatarImage>
                      ) : (
                        <AvatarFallback>
                          {member.name?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">
                        {member.name || "Unknown"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {member.email || "No email"}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={member.role === "owner" ? "default" : "secondary"}
                    className="capitalize gap-1"
                  >
                    {member.role === "owner" ? (
                      <ShieldCheckIcon className="size-3" />
                    ) : (
                      <ShieldIcon className="size-3" />
                    )}
                    {member.role}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDistanceToNow(member.joinedAt, { addSuffix: true })}
                </TableCell>
                {isOwner && (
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
                        {member.role === "admin" && (
                          <DropdownMenuItem
                            onClick={() =>
                              setMemberToChangeRole({
                                member,
                                newRole: "owner",
                              })
                            }
                          >
                            <ShieldCheckIcon className="size-4 mr-2" />
                            Make Owner
                          </DropdownMenuItem>
                        )}
                        {member.role === "owner" && (
                          <DropdownMenuItem
                            onClick={() =>
                              setMemberToChangeRole({
                                member,
                                newRole: "admin",
                              })
                            }
                          >
                            <ShieldIcon className="size-4 mr-2" />
                            Make Admin
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => setMemberToRemove(member)}
                          className="text-destructive focus:text-destructive"
                        >
                          <TrashIcon className="size-4 mr-2" />
                          Remove Member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Remove Member Confirmation Dialog */}
      <Dialog open={!!memberToRemove} onOpenChange={() => setMemberToRemove(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Team Member?</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-medium">{memberToRemove?.name}</span> from this
              organization? They will lose access to all organization resources.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMemberToRemove(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveMember}
            >
              Remove Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Role Confirmation Dialog */}
      <Dialog
        open={!!memberToChangeRole}
        onOpenChange={() => setMemberToChangeRole(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Member Role?</DialogTitle>
            <DialogDescription>
              Are you sure you want to change{" "}
              <span className="font-medium">{memberToChangeRole?.member.name}</span>'s
              role to <span className="font-medium">{memberToChangeRole?.newRole}</span>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMemberToChangeRole(null)}>
              Cancel
            </Button>
            <Button onClick={handleChangeRole}>
              Change Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
