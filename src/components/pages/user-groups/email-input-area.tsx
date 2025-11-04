import { memo } from "react";

type EmailInputAreaProps = {
  value: string;
  onChange: (value: string) => void;
};

export const EmailInputArea = memo(function EmailInputArea({
  value,
  onChange,
}: EmailInputAreaProps) {
  return (
    <div className="space-y-2">
      <textarea
        placeholder="Enter multiple emails (one per line, or comma/semicolon separated)"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-h-[120px] p-3 text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
      />
      <p className="text-xs text-muted-foreground">
        Separate emails with commas, semicolons, or new lines
      </p>
    </div>
  );
});
