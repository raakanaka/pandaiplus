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
 * Extract clean error message from Convex Auth library errors
 * These errors have format: "[CONVEX A(auth:...)] ... Uncaught Error: ErrorName at ..."
 */
function parseAuthError(errorStr: string): string | null {
  // Match pattern: "Uncaught Error: ErrorName at" or "Error: ErrorName at"
  const match = errorStr.match(/(?:Uncaught )?Error:\s*(\w+)\s+at/);
  if (match) {
    const errorName = match[1];
    // Map known auth error names to user-friendly messages
    const errorMessages: Record<string, string> = {
      InvalidAccountId: "No password found. If you signed up with Google, create a password on the Register page.",
      InvalidSecret: "Incorrect password. Please try again.",
      AccountNotFound: "No account found with this email.",
      InvalidVerificationCode: "Invalid or expired verification code. Please request a new one.",
      EmailNotVerified: "Please verify your email address first.",
      TooManyRequests: "Too many attempts. Please wait a few minutes and try again.",
      InvalidToken: "This link has expired. Please request a new one.",
      EmailAlreadyInUse: "An account with this email already exists.",
      CredentialsSignin: "Invalid email or password.",
    };
    return errorMessages[errorName] || errorName;
  }
  return null;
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
    // Check if it's a Convex Auth library error
    const authErrorMessage = parseAuthError(error.message);
    if (authErrorMessage) {
      return {
        message: authErrorMessage,
        display: "toast",
        raw: error,
      };
    }

    // Check if it's a raw Convex error with stack trace
    if (error.message.includes("[CONVEX")) {
      return {
        message: fallback,
        display: "toast",
        raw: error,
      };
    }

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
