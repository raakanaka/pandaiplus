import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MarketingHeaderProps {
  className?: string;
}

export function MarketingHeader({ className }: MarketingHeaderProps) {
  return (
    <header
      className={cn(
        "fixed top-4 left-0 right-0 z-50 flex justify-center px-4",
        className
      )}
    >
      <nav className="flex items-center gap-1 px-2 py-2 rounded-full bg-foreground/95 backdrop-blur-md border border-border/20 shadow-lg">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center w-10 h-10 rounded-full bg-background/10 border border-background/20 ml-1">
          <span className="font-semibold text-base text-background">E</span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1 px-2">
          <Link
            to="/pricing"
            className="text-sm text-background/80 hover:text-background px-4 py-2 rounded-full hover:bg-background/10 transition-colors"
          >
            Pricing
          </Link>
          <Link
            to="/docs"
            className="text-sm text-background/80 hover:text-background px-4 py-2 rounded-full hover:bg-background/10 transition-colors"
          >
            Docs
          </Link>
          <Link
            to="/app"
            className="text-sm text-background/80 hover:text-background px-4 py-2 rounded-full hover:bg-background/10 transition-colors"
          >
            Login
          </Link>
        </div>

        {/* CTA Button */}
        <Link to="/app" className="ml-1">
          <Button size="sm" className="rounded-full h-10 px-6 bg-primary hover:bg-primary/90">
            Register
          </Button>
        </Link>
      </nav>
    </header>
  );
}
