import { Link } from "@tanstack/react-router";
import { XLogoIcon } from "@phosphor-icons/react/dist/csr/XLogo";
import { SunIcon } from "@phosphor-icons/react/dist/csr/Sun";
import { MoonIcon } from "@phosphor-icons/react/dist/csr/Moon";
import { MonitorIcon } from "@phosphor-icons/react/dist/csr/Monitor";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";

const footerLinks = {
  product: {
    title: "Product",
    links: [
      { name: "Features", href: "/features" },
      { name: "Pricing", href: "/pricing" },
      { name: "Solutions", href: "/solutions" },
      { name: "Changelog", href: "/changelog" },
    ],
  },
  resources: {
    title: "Resources",
    links: [
      { name: "Documentation", href: "/docs" },
    ],
  },
  company: {
    title: "Company",
    links: [
      { name: "About", href: "/about" },
      { name: "Contact", href: "/contact" },
      { name: "Customers", href: "/customers" },
    ],
  },
  legal: {
    title: "Legal",
    links: [
      { name: "Privacy", href: "/privacy" },
      { name: "Terms", href: "/terms" },
    ],
  },
};

interface MarketingFooterProps {
  className?: string;
}

export function MarketingFooter({ className }: MarketingFooterProps) {
  const { theme, setTheme } = useTheme();

  return (
    <footer className={cn("border-t  bg-muted/20", className)}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 sm:col-span-4 lg:col-span-2 mb-4 lg:mb-0">
            <Link to="/" className="font-semibold text-xl tracking-tight">
              Evaly
            </Link>
            <p className="text-sm text-muted-foreground mt-3 max-w-xs leading-relaxed">
              The modern platform for online assessments. Create, distribute,
              and analyze tests with ease.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3 mt-6">
              <a
                href="https://x.com/evalyio"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="X (Twitter)"
              >
                <XLogoIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Link Columns */}
          {Object.values(footerLinks).map((section) => (
            <div key={section.title}>
              <h3 className="font-medium text-sm mb-3 md:mb-4">{section.title}</h3>
              <ul className="space-y-2 md:space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 md:mt-16 pt-6 md:pt-8 border-t ">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground text-center sm:text-left">
            <p>© {new Date().getFullYear()} Evaly. All rights reserved.</p>

            {/* Theme Toggle */}
            <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
              <button
                onClick={() => setTheme("light")}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-md transition-colors",
                  theme === "light" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
                aria-label="Light mode"
              >
                <SunIcon className="w-4 h-4" weight={theme === "light" ? "fill" : "regular"} />
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-md transition-colors",
                  theme === "dark" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
                aria-label="Dark mode"
              >
                <MoonIcon className="w-4 h-4" weight={theme === "dark" ? "fill" : "regular"} />
              </button>
              <button
                onClick={() => setTheme("system")}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-md transition-colors",
                  theme === "system" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
                aria-label="System theme"
              >
                <MonitorIcon className="w-4 h-4" weight={theme === "system" ? "fill" : "regular"} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
