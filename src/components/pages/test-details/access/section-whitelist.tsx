import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useEmailValidation } from "@/hooks/useEmailValidation";
import { BulkAddDialog } from "@/components/pages/user-groups/bulk-add-dialog";
import { GroupSelectionDialog } from "./components/group-selection-dialog";
import { formatDistanceToNow } from "date-fns";

type WhitelistSectionProps = {
  testId: string;
  visible: boolean;
};

export function WhitelistSection({ testId, visible }: WhitelistSectionProps) {
  const [email, setEmail] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const { validateBulkEmails } = useEmailValidation();

  const participants = useQuery(api.organizer.testAccess.getTestParticipants, {
    testId: testId as Id<"test">,
  });
  const participantGroups = useQuery(
    api.organizer.testAccess.getTestParticipantGroups,
    {
      testId: testId as Id<"test">,
    },
  );
  const availableGroups = useQuery(api.organizer.userGroup.getUserGroups);

  const addParticipant = useMutation(api.organizer.testAccess.addParticipant);
  const addParticipants = useMutation(api.organizer.testAccess.addParticipants);
  const removeParticipant = useMutation(
    api.organizer.testAccess.removeParticipant,
  );
  const addParticipantGroup = useMutation(
    api.organizer.testAccess.addParticipantGroup,
  );
  const removeParticipantGroup = useMutation(
    api.organizer.testAccess.removeParticipantGroup,
  );

  type Participant =
    | { type: "individual"; id: string; email: string; addedAt: string }
    | {
        type: "group";
        id: string;
        groupId: string;
        name: string;
        members: number;
      };

  const combinedParticipants: Participant[] = [
    ...(participants?.map((p) => ({
      type: "individual" as const,
      id: p._id,
      email: p.email,
      addedAt: formatDistanceToNow(new Date(p.addedAt), { addSuffix: true }),
    })) ?? []),
    ...(participantGroups?.map((g) => ({
      type: "group" as const,
      id: g.id,
      groupId: g.groupId,
      name: g.name,
      members: g.members,
    })) ?? []),
  ];

  const handleAdd = async () => {
    if (!email.trim()) return;
    setIsAdding(true);
    try {
      await addParticipant({
        testId: testId as Id<"test">,
        email: email.trim(),
      });
      toast.success("Participant added");
      setEmail("");
    } finally {
      setIsAdding(false);
    }
  };

  const handleBulkAdd = async (emails: string[]) => {
    await addParticipants({ testId: testId as Id<"test">, emails });
    toast.success(`Added ${emails.length} participant(s)`);
  };

  const handleAddGroups = async (groupIds: string[]) => {
    for (const groupId of groupIds) {
      await addParticipantGroup({
        testId: testId as Id<"test">,
        userGroupId: groupId as Id<"userGroup">,
      });
    }
    toast.success(`Added ${groupIds.length} group(s)`);
  };

  const handleRemove = async (participant: Participant) => {
    if (participant.type === "individual") {
      await removeParticipant({
        participantId: participant.id as Id<"testParticipant">,
      });
      toast.success("Participant removed");
    } else {
      await removeParticipantGroup({
        participantGroupId: participant.id as Id<"testParticipantGroup">,
      });
      toast.success("Group removed");
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="mx-6 mb-4 border p-4 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground mb-3">
              Manage Participants
            </p>

            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex gap-2 w-sm">
                <Input
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAdd();
                    }
                  }}
                  disabled={isAdding}
                />
                <Button
                  onClick={handleAdd}
                  disabled={!email.trim() || isAdding}
                >
                  <PlusIcon className="size-4" />
                  {isAdding ? "Adding..." : "Add"}
                </Button>
              </div>
              <div className="flex gap-2">
                <BulkAddDialog
                  existingEmails={combinedParticipants
                    .filter((p) => p.type === "individual")
                    .map((p) => (p as any).email)}
                  onAddMembers={handleBulkAdd}
                  validateBulkEmails={validateBulkEmails}
                />
                <GroupSelectionDialog
                  availableGroups={availableGroups}
                  onAddGroups={handleAddGroups}
                />
              </div>
            </div>

            {combinedParticipants.length > 0 ? (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Participant</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {combinedParticipants.map((participant) => (
                      <TableRow
                        key={participant.id}
                        className={
                          participant.type === "group"
                            ? "cursor-pointer hover:bg-accent/50"
                            : ""
                        }
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {participant.type === "individual" ? (
                              <>
                                <EnvelopeIcon className="size-4 text-muted-foreground" />
                                <div>
                                  <p className="text-sm font-medium">
                                    {participant.email}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Added {participant.addedAt}
                                  </p>
                                </div>
                              </>
                            ) : (
                              <>
                                <UsersIcon className="size-4 text-primary" />
                                <div>
                                  <p className="text-sm font-medium">
                                    {participant.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {participant.members} members
                                  </p>
                                </div>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              participant.type === "individual"
                                ? "outline"
                                : "secondary"
                            }
                          >
                            {participant.type === "individual"
                              ? "Individual"
                              : "Group"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemove(participant);
                            }}
                          >
                            <TrashIcon className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex items-center justify-center py-8">
                <p className="text-sm text-muted-foreground">
                  No participants added yet
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
