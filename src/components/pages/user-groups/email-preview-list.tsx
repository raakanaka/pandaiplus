import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { memo } from "react";
import type { EmailValidation } from "./types";

type EmailPreviewListProps = {
  emails: EmailValidation[];
};

export const EmailPreviewList = memo(function EmailPreviewList({
  emails,
}: EmailPreviewListProps) {
  return (
    <div className="border rounded-md max-h-[240px] overflow-y-auto">
      <div className="divide-y">
        {emails.map((validated, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-2 p-2 text-sm ${
              validated.status === "valid"
                ? ""
                : validated.status === "invalid"
                  ? "bg-red-50 dark:bg-red-950/20"
                  : "bg-yellow-50 dark:bg-yellow-950/20"
            }`}
          >
            {validated.status === "valid" && (
              <CheckIcon className="size-4 text-green-600 shrink-0" />
            )}
            {validated.status === "invalid" && (
              <WarningCircleIcon className="size-4 text-red-600 shrink-0" />
            )}
            {validated.status === "duplicate" && (
              <WarningCircleIcon className="size-4 text-yellow-600 shrink-0" />
            )}
            <span className="flex-1 font-mono break-all">
              {validated.email}
            </span>
            <span className="text-xs text-muted-foreground capitalize shrink-0">
              {validated.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});
