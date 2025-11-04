import { memo } from "react";

type EmailValidationSummaryProps = {
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
};

export const EmailValidationSummary = memo(function EmailValidationSummary({
  validCount,
  invalidCount,
  duplicateCount,
}: EmailValidationSummaryProps) {
  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground">
          Valid: <span className="font-medium text-foreground">{validCount}</span>
        </span>
      </div>
      {invalidCount > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">
            Invalid:{" "}
            <span className="font-medium text-foreground">{invalidCount}</span>
          </span>
        </div>
      )}
      {duplicateCount > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">
            Duplicate:{" "}
            <span className="font-medium text-foreground">
              {duplicateCount}
            </span>
          </span>
        </div>
      )}
    </div>
  );
});
