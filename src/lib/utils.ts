import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { ConvexError } from 'convex/values'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Extract error message from various error types including ConvexError
 */
export function getErrorMessage(error: unknown, fallback = "An error occurred"): string {
  if (error instanceof ConvexError) {
    return (error.data as { message: string }).message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}
