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
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";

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
      <nav className="flex items-center gap-0.5 px-1.5 py-1.5 rounded-full bg-foreground backdrop-blur-md border border-border/20">
        {/* Logo */}
        <Link to="/" className="flex items-center px-3 py-1.5 rounded-full hover:bg-background/10 transition-colors">
          <span className="font-semibold text-sm text-background">Evaly</span>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-0.5">
          <Popover open={solutionsOpen} onOpenChange={setSolutionsOpen}>
            <PopoverTrigger asChild>
              <button className="text-xs text-background/80 hover:text-background px-3 py-1.5 rounded-full hover:bg-background/10 transition-colors flex items-center gap-1">
                Solutions
                <CaretDownIcon className={cn("w-3 h-3 transition-transform", solutionsOpen && "rotate-180")} />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[520px] p-0 rounded-2xl overflow-hidden" align="start" sideOffset={12}>
              <div className="flex">
                {/* Left Column - Featured */}
                <div className="w-[200px] bg-muted/50 p-4 border-r border-border/50">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
                    By User
                  </div>
                  <div className="space-y-1">
                    {solutionsByUserType.map((solution) => (
                      <Link
                        key={solution.slug}
                        to="/solutions/$slug"
                        params={{ slug: solution.slug }}
                        onClick={() => setSolutionsOpen(false)}
                        className="group flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-background transition-colors"
                      >
                        <solution.icon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary" weight="fill" />
                        <span className="text-xs font-medium group-hover:text-primary">
                          {solution.shortTitle}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Right Column - Use Cases */}
                <div className="flex-1 p-4">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
                    By Use Case
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {solutionsByUseCase.map((solution) => (
                      <Link
                        key={solution.slug}
                        to="/solutions/$slug"
                        params={{ slug: solution.slug }}
                        onClick={() => setSolutionsOpen(false)}
                        className="group flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted transition-colors"
                      >
                        <solution.icon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary" weight="fill" />
                        <span className="text-xs font-medium group-hover:text-primary">
                          {solution.shortTitle}
                        </span>
                      </Link>
                    ))}
                  </div>

                  {/* View All Link */}
                  <div className="mt-4 pt-3 border-t border-border/50">
                    <Link
                      to="/solutions"
                      onClick={() => setSolutionsOpen(false)}
                      className="group inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      View all solutions
                      <ArrowRightIcon className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Link
            to="/features"
            className="text-xs text-background/80 hover:text-background px-3 py-1.5 rounded-full hover:bg-background/10 transition-colors"
          >
            Features
          </Link>
          <Link
            to="/pricing"
            className="text-xs text-background/80 hover:text-background px-3 py-1.5 rounded-full hover:bg-background/10 transition-colors"
          >
            Pricing
          </Link>
          <Link
            to="/docs"
            className="text-xs text-background/80 hover:text-background px-3 py-1.5 rounded-full hover:bg-background/10 transition-colors"
          >
            Docs
          </Link>
          <Link
            to="/login"
            className="text-xs text-background/80 hover:text-background px-3 py-1.5 rounded-full hover:bg-background/10 transition-colors"
          >
            Login
          </Link>
        </div>

        <Link to="/register" className="ml-0.5">
          <Button size="sm" className="rounded-full h-8 px-4 text-xs bg-background text-foreground hover:bg-background/90">
            Register
          </Button>
        </Link>
      </nav>
    </header>
  );
}
