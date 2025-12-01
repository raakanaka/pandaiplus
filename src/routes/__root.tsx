import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouterState,
} from "@tanstack/react-router";
import { Toaster } from "../components/ui/sonner.tsx";
import appCss from "../styles/app.css?url";
import { NotFound } from "@/components/pages/not-found.tsx";
import { ErrorBoundary } from "@/components/shared/error-boundary.tsx";
import { GenericError } from "@/components/pages/error-pages.tsx";
import { QueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils.ts";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { ConvexErrorProvider } from "@/components/providers/convex-error-provider";
import { SpinnerGapIcon } from "@phosphor-icons/react/dist/ssr";
import { motion } from "motion/react";

// WebSite structured data for Google site name
const websiteJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Evaly - Online Assessment Platform",
  alternateName: "Evaly - Online Assessment Platform",
  url: "https://evaly.io",
  description: "Create, deliver, and analyze online tests with real-time monitoring and AI-powered question generation.",
  publisher: {
    "@type": "Organization",
    name: "Evaly",
    url: "https://evaly.io",
    logo: {
      "@type": "ImageObject",
      url: "https://evaly.io/logo.png",
    },
  },
});

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: RootComponent,
    head: () => ({
      meta: [
        {
          charSet: "utf-8",
        },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1",
        },
        {
          title: "Evaly",
        },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "icon", href: "/favicon.ico" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: websiteJsonLd,
        },
      ],
    }),
    notFoundComponent: () => {
      return (
        <RootDocument>
          <NotFound />
        </RootDocument>
      );
    },
    errorComponent: () => {
      return (
        <RootDocument>
          <GenericError />
        </RootDocument>
      );
    },
  }
);

function RootComponent() {
  return (
    <ErrorBoundary
      fallback={
        <RootDocument>
          <GenericError />
        </RootDocument>
      }
      onError={(error, errorInfo) => {
        // Log to error tracking service in production
        if (!import.meta.env.DEV) {
          console.error("Application Error:", error, errorInfo);
          // You can send to Sentry, LogRocket, etc. here
        }
      }}
    >
      <RootDocument>
        <Outlet />
      </RootDocument>
    </ErrorBoundary>
  );
}
function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  const status = useRouterState();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          defer
          src="https://umami.evaly.io/script.js"
          data-website-id="f35337cc-40da-4197-a7fc-192227b8d98b"
        ></script>
      </head>
      <body className={cn("antialiased")}>
        <ThemeProvider defaultTheme="system" storageKey="evaly-ui-theme">
          <ConvexErrorProvider>
            {status.isLoading ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3 }}
                className="fixed top-4 right-4 z-[9999]"
              >
                <SpinnerGapIcon className="size-6 animate-spin" />
              </motion.div>
            ) : null}
            {children}
            <Toaster
              position="top-center"
              invert
            />
          </ConvexErrorProvider>
          {/* <TanStackRouterDevtools /> */}
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
