import { cn } from "@/lib/utils";
import type { Icon } from "@phosphor-icons/react";

interface TestStateScreenProps {
  icon: Icon;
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
    <div className={cn("min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-6 sm:p-8", className)}>
      <div className="w-full max-w-lg text-center space-y-8">
        {/* Icon */}
        <div className="flex justify-center">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center shadow-sm">
            <Icon className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" weight="duotone" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md mx-auto">
            {description}
          </p>
        </div>

        {/* Action */}
        {action && <div className="pt-4">{action}</div>}
      </div>
    </div>
  );
}
