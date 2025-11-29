import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { solutionsByUserType, solutionsByUseCase } from "@/data/solutions";

interface MarketingHeaderProps {
  className?: string;
}

export function MarketingHeader({ className }: MarketingHeaderProps) {
  const [solutionsOpen, setSolutionsOpen] = useState(false);

  return (
    <header
      className={cn(
        "fixed top-4 left-0 right-0 z-50 flex justify-center px-4",
        className
      )}
    >
      <nav className="flex items-center gap-1 px-2 py-2 rounded-full bg-foreground backdrop-blur-md border border-border/20 shadow-lg">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center w-10 h-10 rounded-full bg-background/10 border border-background/20 ml-1">
          <span className="font-semibold text-base text-background">E</span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1 px-2">
          <Popover open={solutionsOpen} onOpenChange={setSolutionsOpen}>
            <PopoverTrigger asChild>
              <button className="text-sm text-background/80 hover:text-background px-4 py-2 rounded-full hover:bg-background/10 transition-colors">
                Solutions
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[600px] p-6" align="start">
              <div className="space-y-6">
                {/* By User Type */}
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    By User Type
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {solutionsByUserType.map((solution) => (
                      <Link
                        key={solution.slug}
                        to="/solutions/$slug"
                        params={{ slug: solution.slug }}
                        onClick={() => setSolutionsOpen(false)}
                        className="group flex items-start gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                      >
                        <div className="flex-shrink-0 p-1.5 rounded-md bg-primary/10 text-primary mt-0.5">
                          <solution.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium mb-1 group-hover:text-primary">
                            {solution.shortTitle}
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {solution.description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* By Use Case */}
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    By Use Case
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {solutionsByUseCase.map((solution) => (
                      <Link
                        key={solution.slug}
                        to="/solutions/$slug"
                        params={{ slug: solution.slug }}
                        onClick={() => setSolutionsOpen(false)}
                        className="group flex items-start gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                      >
                        <div className="flex-shrink-0 p-1.5 rounded-md bg-primary/10 text-primary mt-0.5">
                          <solution.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium mb-1 group-hover:text-primary">
                            {solution.shortTitle}
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {solution.description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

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

        <Link to="/app" className="ml-1">
          <Button size="sm" className="rounded-full h-10 px-6 bg-background text-foreground hover:bg-background/90">
            Register
          </Button>
        </Link>
      </nav>
    </header>
  );
}
