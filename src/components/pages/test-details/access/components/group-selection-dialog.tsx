import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserPlus } from "lucide-react";
import { memo, useState } from "react";

type UserGroup = {
  _id: string;
  name: string;
  memberCount: number;
};

type GroupSelectionDialogProps = {
  availableGroups: UserGroup[] | undefined;
  onAddGroups: (groupIds: string[]) => Promise<void>;
};

export const GroupSelectionDialog = memo(function GroupSelectionDialog({
  availableGroups,
  onAddGroups,
}: GroupSelectionDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  const handleToggleGroup = (groupId: string) => {
    setSelectedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleAdd = async () => {
    if (selectedGroups.length === 0) return;

    setIsAdding(true);
    try {
      await onAddGroups(selectedGroups);
      setSelectedGroups([]);
      setOpen(false);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
          setSelectedGroups([]);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <UserPlus className="size-4" />
          Add Groups
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Participant Groups</DialogTitle>
          <DialogDescription>
            Select user groups to add as test participants
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {availableGroups && availableGroups.length > 0 ? (
            <>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {availableGroups.map((group) => (
                  <div
                    key={group._id}
                    className="flex items-center gap-3 p-3 border rounded-md hover:bg-accent/50 transition-colors"
                  >
                    <Checkbox
                      id={`add-group-${group._id}`}
                      checked={selectedGroups.includes(group._id)}
                      onCheckedChange={() => handleToggleGroup(group._id)}
                    />
                    <div className="flex-1">
                      <Label
                        htmlFor={`add-group-${group._id}`}
                        className="cursor-pointer font-medium"
                      >
                        {group.name}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {group.memberCount} members
                      </p>
                    </div>
                    {selectedGroups.includes(group._id) && (
                      <Badge variant="default">Selected</Badge>
                    )}
                  </div>
                ))}
              </div>
              <Button
                onClick={handleAdd}
                disabled={selectedGroups.length === 0 || isAdding}
                className="w-full"
              >
                {isAdding
                  ? "Adding..."
                  : `Add ${selectedGroups.length} Group${selectedGroups.length !== 1 ? "s" : ""}`}
              </Button>
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No user groups available</p>
              <p className="text-xs mt-1">Create user groups first to add them here</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
});
