import { useEffect, useState } from "react";
import { useBlocker } from "@tanstack/react-router";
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

export const NavigationWarning = () => {
  const [showNavigationWarning, setShowNavigationWarning] = useState(false);

  // Block navigation attempts
  const blocker = useBlocker({
    condition: true, // Always block navigation during test
    blockerFn: () => {
      return new Promise<void>((resolve) => {
        setShowNavigationWarning(true);
        // Store resolve function to call later
        (window as any).__navigationResolve = resolve;
      });
    },
  });

  // Warn on tab close/refresh
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Modern browsers ignore custom messages, but this triggers the dialog
      e.returnValue = "";
      return "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const handleCancelNavigation = () => {
    setShowNavigationWarning(false);
    blocker.reset?.();
  };

  const handleConfirmNavigation = () => {
    setShowNavigationWarning(false);
    // Resolve the promise to allow navigation
    if ((window as any).__navigationResolve) {
      (window as any).__navigationResolve();
      delete (window as any).__navigationResolve;
    }
    blocker.proceed?.();
  };

  return (
    <AlertDialog open={showNavigationWarning} onOpenChange={setShowNavigationWarning}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave Test?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to leave this test? Your answers are automatically saved.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancelNavigation}>
            Stay on Test
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirmNavigation}>
            Leave Test
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
