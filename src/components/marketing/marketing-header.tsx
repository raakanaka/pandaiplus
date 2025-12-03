import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { solutionsByUserType, solutionsByUseCase } from "@/data/solutions";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { ListIcon } from "@phosphor-icons/react/dist/csr/List";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { SpinnerGapIcon } from "@phosphor-icons/react/dist/csr/SpinnerGap";
import { motion, AnimatePresence } from "motion/react";

interface MarketingHeaderProps {
  className?: string;
}

export function MarketingHeader({ className }: MarketingHeaderProps) {
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(false);

  return (
    <header
      className={cn(
        "sticky top-2 z-40 flex justify-center px-4 py-2",
        className
      )}
    >
      {/* Mobile Nav - Full Width */}
      <nav className="md:hidden flex items-center justify-between w-full px-4 py-3 rounded-full bg-muted/90 backdrop-blur-md">
        <Link to="/" className="flex items-center">
          <span className="font-semibold text-sm">Evaly</span>
        </Link>

        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <button className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-muted transition-colors">
              <ListIcon className="w-5 h-5" weight="bold" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:w-[340px] p-0 border-l-0 sm:border-l">
            <div className="flex flex-col h-full bg-background">
              {/* Mobile Menu Links */}
              <div className="flex-1 overflow-y-auto px-6 pt-16 pb-6">
                {/* Main Navigation */}
                <div className="space-y-1">
                  <Link
                    to="/features"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-3 text-lg font-medium hover:text-primary transition-colors"
                  >
                    Features
                  </Link>
                  <Link
                    to="/pricing"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-3 text-lg font-medium hover:text-primary transition-colors"
                  >
                    Pricing
                  </Link>
                  <Link
                    to="/docs"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-3 text-lg font-medium hover:text-primary transition-colors"
                  >
                    Docs
                  </Link>
                </div>

                {/* Solutions Section - Collapsible */}
                <Collapsible open={mobileSolutionsOpen} onOpenChange={setMobileSolutionsOpen}>
                  <CollapsibleTrigger className="flex items-center justify-between w-full py-3 text-lg font-medium hover:text-primary transition-colors">
                    Solutions
                    <CaretDownIcon className={cn("w-5 h-5 text-muted-foreground transition-transform duration-200", mobileSolutionsOpen && "rotate-180")} />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="overflow-hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                    <div className="pt-2 pb-4 space-y-4">
                      {/* By User */}
                      <div>
                        <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                          By User
                        </div>
                        <div className="space-y-0.5">
                          {solutionsByUserType.map((solution) => (
                            <Link
                              key={solution.slug}
                              to="/solutions/$slug"
                              params={{ slug: solution.slug }}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center gap-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <solution.icon className="w-4 h-4" weight="fill" />
                              {solution.shortTitle}
                            </Link>
                          ))}
                        </div>
                      </div>
                      {/* By Use Case */}
                      <div>
                        <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                          By Use Case
                        </div>
                        <div className="space-y-0.5">
                          {solutionsByUseCase.map((solution) => (
                            <Link
                              key={solution.slug}
                              to="/solutions/$slug"
                              params={{ slug: solution.slug }}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center gap-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <solution.icon className="w-4 h-4" weight="fill" />
                              {solution.shortTitle}
                            </Link>
                          ))}
                        </div>
                      </div>
                      <Link
                        to="/solutions"
                        onClick={() => setMobileMenuOpen(false)}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        View all solutions
                        <ArrowRightIcon className="w-3 h-3" />
                      </Link>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>

              {/* Mobile Menu Footer */}
              <div className="px-6 py-6 border-t space-y-3">
                <AnimatePresence mode="wait">
                  <AuthLoading>
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex justify-center py-4"
                    >
                      <SpinnerGapIcon className="w-5 h-5 animate-spin text-muted-foreground" />
                    </motion.div>
                  </AuthLoading>
                  <Unauthenticated>
                    <motion.div
                      key="unauthenticated"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block">
                        <Button variant="outline" className="w-full rounded-full">
                          Login
                        </Button>
                      </Link>
                      <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block">
                        <Button className="w-full" rounded>
                          Register
                          <ArrowRightIcon className="w-4 h-4" />
                        </Button>
                      </Link>
                    </motion.div>
                  </Unauthenticated>
                  <Authenticated>
                    <motion.div
                      key="authenticated"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <Link to="/app" onClick={() => setMobileMenuOpen(false)} className="block">
                        <Button variant="outline" className="w-full rounded-full">
                          Create Test
                        </Button>
                      </Link>
                      <Link to="/t" onClick={() => setMobileMenuOpen(false)} className="block">
                        <Button className="w-full" rounded>
                          Join Test
                          <ArrowRightIcon className="w-4 h-4" />
                        </Button>
                      </Link>
                    </motion.div>
                  </Authenticated>
                </AnimatePresence>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>

      {/* Desktop Nav - Centered Pill */}
      <nav className="hidden md:flex items-center gap-0.5 px-1.5 py-1.5 rounded-full bg-muted/90 backdrop-blur-md">
        {/* Logo */}
        <Link to="/" className="flex items-center px-3 py-1.5 rounded-full border bg-card transition-colors">
          <span className="font-medium text-sm">Evaly</span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="flex items-center gap-0.5">
          <Popover open={solutionsOpen} onOpenChange={setSolutionsOpen}>
            <PopoverTrigger asChild>
              <button className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-1">
                Solutions
                <CaretDownIcon className={cn("w-3 h-3 transition-transform", solutionsOpen && "rotate-180")} />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[520px] p-0 rounded-2xl overflow-hidden" align="start" sideOffset={12}>
              <div className="flex">
                {/* Left Column - Featured */}
                <div className="w-[200px] bg-muted/50 p-4 border-r ">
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
                        <span className="text-sm font-medium group-hover:text-primary">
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
                        <span className="text-sm font-medium group-hover:text-primary">
                          {solution.shortTitle}
                        </span>
                      </Link>
                    ))}
                  </div>

                  {/* View All Link */}
                  <div className="mt-4 pt-3 border-t ">
                    <Link
                      to="/solutions"
                      onClick={() => setSolutionsOpen(false)}
                      className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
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
            className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            Features
          </Link>
          <Link
            to="/pricing"
            className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            Pricing
          </Link>
          <Link
            to="/docs"
            className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            Docs
          </Link>
          <Unauthenticated>
            <Link
              to="/login"
              className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              Login
            </Link>
          </Unauthenticated>
        </div>

        {/* Desktop Auth Buttons */}
        <AnimatePresence mode="wait">
          <AuthLoading>
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-3 py-1.5"
            >
              <SpinnerGapIcon className="w-4 h-4 animate-spin text-muted-foreground" />
            </motion.div>
          </AuthLoading>
          <Unauthenticated>
            <motion.div
              key="unauthenticated"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Link to="/register" className="ml-0.5">
                <Button size="sm" rounded>
                  Register
                </Button>
              </Link>
            </motion.div>
          </Unauthenticated>
          <Authenticated>
            <motion.div
              key="authenticated"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-0.5"
            >
              <Link
                to="/t"
                className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-muted transition-colors"
              >
                Join Test
              </Link>
              <Link to="/app" className="ml-0.5">
                <Button size="sm" rounded>
                  Create Test
                </Button>
              </Link>
            </motion.div>
          </Authenticated>
        </AnimatePresence>
      </nav>
    </header>
  );
}
