import { cn } from "@/lib/utils";
import { InfoIcon } from "@phosphor-icons/react/dist/csr/Info";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { LightbulbIcon } from "@phosphor-icons/react/dist/csr/Lightbulb";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import {
  DemoMonitoringOverview,
  DemoResultsOverview,
  DemoQuestionProgressGrid,
  DemoAIGeneration,
  DemoTranslation,
  DemoAntiCheating,
  DemoTeamCollab,
  DemoScheduling,
} from "@/components/pages/landing-page-demos";

/**
 * Status dot indicator for visualizing answer statuses
 */
export function StatusDot({
  color,
  label,
}: {
  color: "green" | "red" | "amber" | "gray";
  label?: string;
}) {
  const colorClasses = {
    green: "bg-emerald-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
    gray: "bg-gray-400",
  };

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={cn("w-3 h-3 rounded-full inline-block", colorClasses[color])}
      />
      {label && <span className="text-sm">{label}</span>}
    </span>
  );
}

/**
 * Status legend showing all status colors
 */
export function StatusLegend() {
  return (
    <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg border border-border/50 not-prose my-4">
      <StatusDot color="green" label="Correct" />
      <StatusDot color="red" label="Wrong" />
      <StatusDot color="amber" label="Needs Review" />
      <StatusDot color="gray" label="Unanswered" />
    </div>
  );
}

/**
 * Callout box for tips, warnings, and info
 */
export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: "info" | "warning" | "tip" | "success";
  title?: string;
  children: React.ReactNode;
}) {
  const styles = {
    info: {
      bg: "bg-blue-500/10 border-blue-500/20",
      icon: <InfoIcon className="w-5 h-5 text-blue-500" weight="fill" />,
      defaultTitle: "Info",
    },
    warning: {
      bg: "bg-amber-500/10 border-amber-500/20",
      icon: <WarningIcon className="w-5 h-5 text-amber-500" weight="fill" />,
      defaultTitle: "Warning",
    },
    tip: {
      bg: "bg-emerald-500/10 border-emerald-500/20",
      icon: <LightbulbIcon className="w-5 h-5 text-emerald-500" weight="fill" />,
      defaultTitle: "Tip",
    },
    success: {
      bg: "bg-emerald-500/10 border-emerald-500/20",
      icon: <CheckCircleIcon className="w-5 h-5 text-emerald-500" weight="fill" />,
      defaultTitle: "Success",
    },
  };

  const style = styles[type];

  return (
    <div
      className={cn(
        "flex gap-3 p-4 rounded-lg border not-prose my-4",
        style.bg
      )}
    >
      <div className="flex-shrink-0 mt-0.5">{style.icon}</div>
      <div className="flex-1 min-w-0">
        {title && (
          <p className="font-medium text-foreground mb-1">{title}</p>
        )}
        <div className="text-sm text-muted-foreground [&>p]:m-0">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Feature demo wrapper with title
 */
export function FeatureDemo({
  type,
  title,
}: {
  type:
    | "monitoring"
    | "results"
    | "progress-grid"
    | "ai"
    | "translation"
    | "anti-cheating"
    | "team"
    | "scheduling";
  title?: string;
}) {
  const demos: Record<string, React.ReactNode> = {
    monitoring: <DemoMonitoringOverview />,
    results: <DemoResultsOverview />,
    "progress-grid": <DemoQuestionProgressGrid />,
    ai: <DemoAIGeneration />,
    translation: <DemoTranslation />,
    "anti-cheating": <DemoAntiCheating />,
    team: <DemoTeamCollab />,
    scheduling: <DemoScheduling />,
  };

  return (
    <div className="not-prose my-6">
      {title && (
        <p className="text-sm font-medium text-muted-foreground mb-3">
          {title}
        </p>
      )}
      <div className="rounded-xl border border-border overflow-hidden bg-card p-4">
        {demos[type]}
      </div>
    </div>
  );
}

/**
 * Video embed component
 */
export function Video({
  src,
  title,
  poster,
}: {
  src: string;
  title?: string;
  poster?: string;
}) {
  return (
    <div className="not-prose my-6">
      {title && (
        <p className="text-sm font-medium text-muted-foreground mb-3">
          {title}
        </p>
      )}
      <video
        src={src}
        poster={poster}
        controls
        className="w-full rounded-xl border border-border"
      />
    </div>
  );
}

/**
 * Keyboard shortcut display
 */
export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="px-2 py-1 text-xs font-mono bg-muted border border-border rounded">
      {children}
    </kbd>
  );
}

/**
 * All MDX components to be passed to useMDXComponent
 */
export const mdxComponents = {
  StatusDot,
  StatusLegend,
  Callout,
  FeatureDemo,
  Video,
  Kbd,
};
