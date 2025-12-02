import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { MarketingHeader } from "./marketing-header";
import { MarketingFooter } from "./marketing-footer";
import { PromoBanner } from "./promo-banner";
import { cn } from "@/lib/utils";
import { useLocation } from "@tanstack/react-router";

interface MarketingLayoutProps {
  children: React.ReactNode;
  className?: string;
  showHeader?: boolean;
  showFooter?: boolean;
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
}: MarketingLayoutProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const location = useLocation();

  // Initialize Lenis
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PromoBanner />
      {showHeader && <MarketingHeader />}
      <main className={cn("flex-1 pt-20", className)}>
        {children}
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
  bordered?: boolean;
  variant?: "default" | "muted";
  id?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "full";
}

export function Section({
  children,
  className,
  bordered = false,
  variant = "default",
  id,
  maxWidth = "6xl",
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "py-20 md:py-28",
        bordered && "border-t ",
        variant === "muted" && "bg-muted/20",
        className
      )}
    >
      <div className={cn("mx-auto px-6", maxWidthClasses[maxWidth])}>
        {children}
      </div>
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
        "mb-12 md:mb-16",
        align === "center" && "text-center",
        className
      )}
    >
      {badge && (
        <div
          className={cn(
            "inline-block px-3 py-1 text-xs font-medium text-muted-foreground bg-muted rounded-full mb-4",
            align === "center" && "mx-auto"
          )}
        >
          {badge}
        </div>
      )}
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "text-lg text-muted-foreground max-w-2xl leading-relaxed",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
