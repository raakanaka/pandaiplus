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
import { motion, AnimatePresence } from "motion/react";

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
        {
          defer: true,
          src: "https://umami.evaly.io/script.js",
          "data-website-id": "f35337cc-40da-4197-a7fc-192227b8d98b",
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
      </head>
      <body className={cn("antialiased")}>
        <ThemeProvider defaultTheme="system" storageKey="evaly-ui-theme">
          <ConvexErrorProvider>
            <AnimatePresence>
              {status.isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed top-0 left-0 right-0 z-[9999] h-1"
                >
                  <motion.div
                    className="h-full bg-primary"
                    initial={{ width: "0%" }}
                    animate={{ width: "90%" }}
                    transition={{ duration: 10, ease: "easeOut" }}
                  />
                  <motion.div
                    className="absolute top-0 right-0 h-full w-24 bg-gradient-to-r from-transparent to-primary/50"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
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
