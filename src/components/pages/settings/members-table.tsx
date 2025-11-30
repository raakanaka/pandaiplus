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
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { formatDistanceToNow } from "date-fns";
import { Image } from "@/components/ui/image";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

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
  const { handleError } = useConvexErrorHandler();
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
      handleError(error);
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
      handleError(error);
    }
  };

  if (members.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="size-12 rounded-xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
          <UsersIcon className="size-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">No members found</p>
        <p className="text-xs text-muted-foreground mt-1">
          Invite team members to get started
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border overflow-hidden">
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
                    className={`capitalize gap-1.5 rounded-full ${
                      member.role === "owner"
                        ? "bg-violet-500/10 text-violet-600"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {member.role === "owner" ? (
                      <ShieldCheckIcon className="size-3" weight="fill" />
                    ) : (
                      <ShieldIcon className="size-3" weight="fill" />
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
