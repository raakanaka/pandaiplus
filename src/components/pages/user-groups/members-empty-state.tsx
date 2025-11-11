import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { memo } from "react";

export const MembersEmptyState = memo(function MembersEmptyState() {
  return (
    <div className="text-center py-12 text-muted-foreground border border-dashed rounded-md">
      <EnvelopeIcon className="size-6 mx-auto mb-2 opacity-50" />
      <p className="text-sm">No members added yet</p>
    </div>
  );
});
