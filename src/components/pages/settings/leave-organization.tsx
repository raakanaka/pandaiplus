;

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { SignOutIcon } from "@phosphor-icons/react/dist/csr/SignOut";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ConvexError } from "convex/values";

interface LeaveOrganizationProps {
  organizationId: Id<"organization">;
  organizationName: string;
}

export const LeaveOrganization = ({
  organizationId,
  organizationName,
}: LeaveOrganizationProps) => {
  const [isLeaving, setIsLeaving] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const leaveOrganization = useMutation(api.organizer.organization.leaveOrganization);
  const navigate = useNavigate();

  const handleLeave = async () => {
    setIsLeaving(true);
    try {
      await leaveOrganization({ organizationId });
      toast.success(`You have left ${organizationName}`);
      setIsOpen(false);

      // Redirect to app home (will show another org or onboarding)
      setTimeout(() => {
        navigate({ to: "/app" });
      }, 500);
    } catch (error) {
      const errorMessage =
        error instanceof ConvexError
          ? (error.data as { message: string }).message
          : "Failed to leave organization";
      toast.error(errorMessage);
      console.error("Error leaving organization:", error);
      setIsLeaving(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="gap-2">
          <SignOutIcon className="size-4" />
          Leave Organization
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave {organizationName}?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to leave this organization? You will lose access to all tests
            and data associated with this organization. You can only rejoin if invited again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLeaving}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleLeave();
            }}
            disabled={isLeaving}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLeaving ? "Leaving..." : "Leave Organization"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
