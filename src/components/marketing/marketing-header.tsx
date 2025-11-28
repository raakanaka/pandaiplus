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
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { cn } from "@/lib/utils";

const useCases = [
  {
    icon: GraduationCapIcon,
    title: "Educators",
    description: "Classroom assessments & student tracking",
    href: "/use-cases#educators",
  },
  {
    icon: BuildingsIcon,
    title: "Companies",
    description: "Employee training & skills validation",
    href: "/use-cases#companies",
  },
  {
    icon: UsersIcon,
    title: "Training Centers",
    description: "Course management & certifications",
    href: "/use-cases#training-centers",
  },
  {
    icon: BookOpenIcon,
    title: "Self-Learners",
    description: "Practice tests & progress tracking",
    href: "/use-cases#self-learners",
  },
];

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
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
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
                  Use Cases
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-1 p-2">
                    {useCases.map((useCase) => (
                      <li key={useCase.title}>
                        <NavigationMenuLink asChild>
                          <Link
                            to={useCase.href}
                            className="flex items-start gap-3 rounded-md p-3 hover:bg-accent transition-colors"
                          >
                            <useCase.icon className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                            <div>
                              <div className="text-sm font-medium">{useCase.title}</div>
                              <p className="text-xs text-muted-foreground">
                                {useCase.description}
                              </p>
                            </div>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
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

                {/* Use Cases Section */}
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Use Cases
                </div>
                {useCases.map((useCase) => (
                  <Link
                    key={useCase.title}
                    to={useCase.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg hover:bg-muted transition-colors"
                  >
                    <useCase.icon className="h-4 w-4 text-primary" />
                    {useCase.title}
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
