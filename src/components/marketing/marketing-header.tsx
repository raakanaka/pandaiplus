import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { ListIcon } from "@phosphor-icons/react/dist/csr/List";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { cn } from "@/lib/utils";
import { solutionsByUserType, solutionsByUseCase } from "@/data/solutions";

interface MarketingHeaderProps {
  className?: string;
}

export function MarketingHeader({ className }: MarketingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50",
        className
      )}
    >
      <div className="px-6 md:px-10">
        <div className="flex items-center justify-between h-16">
          {/* Logo + Navigation */}
          <div className="flex items-center gap-8">
            <Link to="/" className="font-semibold text-xl tracking-tight">
              Evaly
            </Link>

            {/* Desktop Navigation */}
            <NavigationMenu className="hidden md:flex">
              <NavigationMenuList>
                <NavigationMenuItem>
                  <Link
                    to="/features"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2"
                  >
                    Features
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuTrigger className="text-sm text-muted-foreground hover:text-foreground bg-transparent hover:bg-transparent data-[state=open]:bg-transparent">
                    Solutions
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid grid-cols-[1fr_1fr_240px] gap-8 p-8 w-[800px]">
                      {/* By User Type */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-px flex-1 bg-border/50"></div>
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                            By User Type
                          </p>
                          <div className="h-px flex-1 bg-border/50"></div>
                        </div>
                        <ul className="grid gap-2">
                          {solutionsByUserType.map((solution) => (
                            <li key={solution.slug}>
                              <NavigationMenuLink asChild>
                                <Link
                                  to="/solutions/$slug"
                                  params={{ slug: solution.slug }}
                                  className="group flex items-start gap-3 rounded-lg p-3 hover:bg-muted/50 transition-all duration-200"
                                >
                                  <div className="mt-0.5 p-1.5 rounded-md bg-primary/5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <solution.icon className="h-4 w-4" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium leading-none mb-1.5 group-hover:text-primary transition-colors">
                                      {solution.shortTitle}
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                      {solution.description}
                                    </p>
                                  </div>
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* By Use Case */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-px flex-1 bg-border/50"></div>
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                            By Use Case
                          </p>
                          <div className="h-px flex-1 bg-border/50"></div>
                        </div>
                        <ul className="grid gap-2">
                          {solutionsByUseCase.map((solution) => (
                            <li key={solution.slug}>
                              <NavigationMenuLink asChild>
                                <Link
                                  to="/solutions/$slug"
                                  params={{ slug: solution.slug }}
                                  className="group flex items-start gap-3 rounded-lg p-3 hover:bg-muted/50 transition-all duration-200"
                                >
                                  <div className="mt-0.5 p-1.5 rounded-md bg-primary/5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <solution.icon className="h-4 w-4" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium leading-none mb-1.5 group-hover:text-primary transition-colors">
                                      {solution.shortTitle}
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                      {solution.description}
                                    </p>
                                  </div>
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* CTA Card */}
                      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/90 to-primary p-6 text-primary-foreground flex flex-col justify-between shadow-lg">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>
                        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 h-24 w-24 rounded-full bg-black/10 blur-2xl"></div>

                        <div className="relative z-10">
                          <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center mb-4 backdrop-blur-sm border border-white/20">
                            <SparkleIcon className="h-5 w-5 text-white" weight="fill" />
                          </div>
                          <h3 className="font-semibold text-lg mb-2">Try Evaly Free</h3>
                          <p className="text-sm text-primary-foreground/90 leading-relaxed mb-6">
                            Create your first test in minutes. No credit card required.
                          </p>
                        </div>

                        <Link to="/app" className="relative z-10">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full bg-white text-primary hover:bg-white/90 border-0 shadow-sm font-medium"
                          >
                            Get Started
                            <ArrowRightIcon className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link
                    to="/pricing"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2"
                  >
                    Pricing
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link
                    to="/docs"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2"
                  >
                    Docs
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link
                    to="/blog"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2"
                  >
                    Blog
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/app">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/app">
              <Button size="sm" className="btn-marketing">
                Get Started
                <ArrowRightIcon className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <ListIcon className="h-5 w-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-xs">
              <SheetHeader>
                <SheetTitle className="text-left font-semibold">Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 mt-6">
                <Link
                  to="/features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-muted transition-colors"
                >
                  Features
                </Link>

                {/* Solutions - By User Type */}
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  By user type
                </div>
                {solutionsByUserType.map((solution) => (
                  <Link
                    key={solution.slug}
                    to="/solutions/$slug"
                    params={{ slug: solution.slug }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg hover:bg-muted transition-colors"
                  >
                    <solution.icon className="h-4 w-4 text-primary" />
                    {solution.shortTitle}
                  </Link>
                ))}

                {/* Solutions - By Use Case */}
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mt-2">
                  By use case
                </div>
                {solutionsByUseCase.map((solution) => (
                  <Link
                    key={solution.slug}
                    to="/solutions/$slug"
                    params={{ slug: solution.slug }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg hover:bg-muted transition-colors"
                  >
                    <solution.icon className="h-4 w-4 text-primary" />
                    {solution.shortTitle}
                  </Link>
                ))}

                <div className="h-px bg-border my-2" />

                <Link
                  to="/pricing"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-muted transition-colors"
                >
                  Pricing
                </Link>
                <Link
                  to="/docs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-muted transition-colors"
                >
                  Docs
                </Link>
                <Link
                  to="/blog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-muted transition-colors"
                >
                  Blog
                </Link>
              </nav>
              <div className="mt-8 pt-6 border-t space-y-3">
                <Link
                  to="/app"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block"
                >
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link
                  to="/app"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block"
                >
                  <Button className="w-full">
                    Get Started
                    <ArrowRightIcon className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
