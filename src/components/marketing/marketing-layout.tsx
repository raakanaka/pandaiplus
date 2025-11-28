import { MarketingHeader } from "./marketing-header";
import { MarketingFooter } from "./marketing-footer";
import { cn } from "@/lib/utils";

interface MarketingLayoutProps {
  children: React.ReactNode;
  className?: string;
  /** Whether to show the header */
  showHeader?: boolean;
  /** Whether to show the footer */
  showFooter?: boolean;
  /** Maximum width of the content container */
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "full";
}

const maxWidthClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  full: "max-w-full",
};

export function MarketingLayout({
  children,
  className,
  showHeader = true,
  showFooter = true,
  maxWidth = "6xl",
}: MarketingLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {showHeader && <MarketingHeader />}
      <main className={cn("flex-1", className)}>
        <div className={cn("container mx-auto px-4", maxWidthClasses[maxWidth])}>
          {children}
        </div>
      </main>
      {showFooter && <MarketingFooter />}
    </div>
  );
}

/**
 * Section component for consistent section spacing on marketing pages
 */
interface SectionProps {
  children: React.ReactNode;
  className?: string;
  /** Add top border */
  bordered?: boolean;
  /** Background variant */
  variant?: "default" | "muted";
}

export function Section({
  children,
  className,
  bordered = false,
  variant = "default",
}: SectionProps) {
  return (
    <section
      className={cn(
        "py-16 md:py-24",
        bordered && "border-t border-border",
        variant === "muted" && "bg-muted/30",
        className
      )}
    >
      {children}
    </section>
  );
}

/**
 * SectionHeader for consistent section titles
 */
interface SectionHeaderProps {
  badge?: string;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
}

export function SectionHeader({
  badge,
  title,
  description,
  className,
  align = "left",
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "mb-12",
        align === "center" && "text-center",
        className
      )}
    >
      {badge && (
        <div
          className={cn(
            "inline-block border px-3 py-1 text-xs text-muted-foreground mb-4",
            align === "center" && "mx-auto"
          )}
        >
          {badge}
        </div>
      )}
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "text-muted-foreground max-w-2xl",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
