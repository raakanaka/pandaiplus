import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { ConvexError } from 'convex/values'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ============================================================================
// Error Handling Types & Utilities
// ============================================================================

/**
 * How the error should be displayed to the user
 */
export type ErrorDisplay = "toast" | "dialog" | "banner" | "none";

/**
 * Structured error data from ConvexError
 */
export type AppErrorData = {
  message: string;
  code?: string;
  display?: ErrorDisplay;
  /** Title for dialog/banner display */
  title?: string;
  /** Redirect path after dismissing (e.g., "/app/settings?tab=billing") */
  redirect?: string;
  /** Action button label (e.g., "Upgrade Plan") */
  action?: string;
  /** Additional context data */
  [key: string]: unknown;
};

/**
 * Parsed error result with all relevant info
 */
export type ParsedError = {
  message: string;
  code?: string;
  display: ErrorDisplay;
  title?: string;
  redirect?: string;
  action?: string;
  raw: unknown;
};

/**
 * Default display type based on error code patterns
 */
function getDefaultDisplay(code?: string): ErrorDisplay {
  if (!code) return "toast";

  // Limit/billing errors should show dialog
  if (code.includes("LIMIT_EXCEEDED") || code.includes("LIMIT_REACHED")) {
    return "dialog";
  }

  // Auth errors might redirect
  if (code.includes("UNAUTHORIZED") || code.includes("FORBIDDEN")) {
    return "toast";
  }

  return "toast";
}

/**
 * Parse any error into a structured format
 */
export function parseError(error: unknown, fallback = "An error occurred"): ParsedError {
  if (error instanceof ConvexError) {
    const data = error.data as AppErrorData;
    return {
      message: data.message || fallback,
      code: data.code,
      display: data.display || getDefaultDisplay(data.code),
      title: data.title,
      redirect: data.redirect,
      action: data.action,
      raw: error,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      display: "toast",
      raw: error,
    };
  }

  return {
    message: fallback,
    display: "toast",
    raw: error,
  };
}

/**
 * Extract error message from various error types including ConvexError
 * @deprecated Use parseError() for more control
 */
export function getErrorMessage(error: unknown, fallback = "An error occurred"): string {
  return parseError(error, fallback).message;
}
