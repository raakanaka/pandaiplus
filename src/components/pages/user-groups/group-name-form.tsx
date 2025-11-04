import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { memo } from "react";

type GroupNameFormProps = {
  groupName: string;
  originalName: string;
  isSaving: boolean;
  onNameChange: (name: string) => void;
  onSave: () => void;
};

export const GroupNameForm = memo(function GroupNameForm({
  groupName,
  originalName,
  isSaving,
  onNameChange,
  onSave,
}: GroupNameFormProps) {
  const hasChanged = groupName.trim() !== originalName;
  const isValid = groupName.trim().length > 0;

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-4">
        <div className="flex-1 space-y-2">
          <Label htmlFor="group-name">Group Name *</Label>
          <Input
            id="group-name"
            placeholder="e.g., Computer Science 101"
            value={groupName}
            onChange={(e) => onNameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && hasChanged && isValid) {
                onSave();
              }
            }}
          />
        </div>
        <Button
          onClick={onSave}
          disabled={!hasChanged || !isValid || isSaving}
          className="shrink-0"
        >
          {isSaving ? "Saving..." : "Save Name"}
        </Button>
      </div>
    </div>
  );
});
