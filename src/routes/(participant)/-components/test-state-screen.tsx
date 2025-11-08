import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface TestStateScreenProps {
  icon: LucideIcon;
  title: string;
  description: string | React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function TestStateScreen({
  icon: Icon,
  title,
  description,
  action,
  className,
}: TestStateScreenProps) {
  return (
    <div className={cn("min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4 sm:p-6", className)}>
      <div className="w-full max-w-md text-center space-y-6">
        {/* Icon */}
        <div className="flex justify-center">
          <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-muted flex items-center justify-center">
            <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-muted-foreground" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        {/* Action */}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}
