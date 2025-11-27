import { createContext, useCallback, useContext, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { parseError, type ParsedError } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";

// ============================================================================
// Context
// ============================================================================

type ConvexErrorContextValue = {
  handleError: (error: unknown, fallbackMessage?: string) => ParsedError;
};

const ConvexErrorContext = createContext<ConvexErrorContextValue | null>(null);

// ============================================================================
// Provider
// ============================================================================

/**
 * Provider for handling ConvexError responses with automatic display routing.
 * Supports toast, dialog, banner, and silent error handling based on error.data.display
 */
export function ConvexErrorProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [dialogError, setDialogError] = useState<ParsedError | null>(null);

  const handleError = useCallback((error: unknown, fallbackMessage?: string) => {
    const parsed = parseError(error, fallbackMessage);

    switch (parsed.display) {
      case "dialog":
        setDialogError(parsed);
        break;

      case "toast":
        toast.error(parsed.title || "Error", {
          description: parsed.message,
          action: parsed.redirect ? {
            label: parsed.action || "View",
            onClick: () => navigate({ to: parsed.redirect! }),
          } : undefined,
        });
        break;

      case "banner":
        // Banner falls back to toast for now
        toast.error(parsed.message);
        break;

      case "none":
        // Silent - just log
        console.error("[Silent Error]", parsed);
        break;
    }

    return parsed;
  }, [navigate]);

  const closeDialog = useCallback(() => {
    setDialogError(null);
  }, []);

  const handleDialogAction = useCallback(() => {
    if (dialogError?.redirect) {
      navigate({ to: dialogError.redirect });
    }
    setDialogError(null);
  }, [dialogError, navigate]);

  return (
    <ConvexErrorContext.Provider value={{ handleError }}>
      {children}
      <ConvexErrorDialog
        error={dialogError}
        onClose={closeDialog}
        onAction={handleDialogAction}
      />
    </ConvexErrorContext.Provider>
  );
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook for handling ConvexError with automatic display routing.
 *
 * @example
 * ```tsx
 * const { handleError } = useConvexErrorHandler();
 *
 * try {
 *   await someMutation();
 * } catch (error) {
 *   handleError(error);
 * }
 * ```
 */
export function useConvexErrorHandler() {
  const context = useContext(ConvexErrorContext);

  if (!context) {
    throw new Error("useConvexErrorHandler must be used within ConvexErrorProvider");
  }

  return context;
}

// ============================================================================
// Dialog Component (internal)
// ============================================================================

function ConvexErrorDialog({
  error,
  onClose,
  onAction
}: {
  error: ParsedError | null;
  onClose: () => void;
  onAction: () => void;
}) {
  if (!error) return null;

  const title = error.title || getDefaultTitle(error.code);
  const hasAction = error.redirect || error.action;

  return (
    <AlertDialog open={!!error} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 size-10 rounded-full bg-destructive/10 flex items-center justify-center">
              <WarningCircleIcon className="size-5 text-destructive" />
            </div>
            <div className="flex-1 min-w-0">
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription className="mt-2 whitespace-pre-line">
                {error.message}
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>
            {hasAction ? "Cancel" : "OK"}
          </AlertDialogCancel>
          {hasAction && (
            <AlertDialogAction onClick={onAction}>
              {error.action || "View Details"}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function getDefaultTitle(code?: string): string {
  if (!code) return "Error";

  if (code.includes("LIMIT_EXCEEDED") || code.includes("LIMIT_REACHED")) {
    return "Limit Reached";
  }
  if (code.includes("UNAUTHORIZED") || code.includes("FORBIDDEN")) {
    return "Access Denied";
  }
  if (code.includes("NOT_FOUND")) {
    return "Not Found";
  }
  if (code.includes("VALIDATION")) {
    return "Validation Error";
  }

  return "Error";
}
