import { useState } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BriefcaseIcon } from "@phosphor-icons/react/dist/csr/Briefcase";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { PenNibIcon } from "@phosphor-icons/react/dist/csr/PenNib";
import { StorefrontIcon } from "@phosphor-icons/react/dist/csr/Storefront";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";
import { cn } from "@/lib/utils";

const orgTypes = [
  {
    id: "school",
    label: "School",
    icon: <GraduationCapIcon size={20} weight="duotone" />,
  },
  {
    id: "company",
    label: "Company",
    icon: <BriefcaseIcon size={20} weight="duotone" />,
  },
  {
    id: "startup",
    label: "Startup",
    icon: <RocketIcon size={20} weight="duotone" />,
  },
  {
    id: "course",
    label: "Digital Course",
    icon: <BookOpenIcon size={20} weight="duotone" />,
  },
  {
    id: "freelancer",
    label: "Freelancer",
    icon: <PenNibIcon size={20} weight="duotone" />,
  },
  {
    id: "other",
    label: "Other",
    icon: <StorefrontIcon size={20} weight="duotone" />,
  },
];

interface DialogCreateOrganizationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DialogCreateOrganization({
  open,
  onOpenChange,
}: DialogCreateOrganizationProps) {
  const { handleError } = useConvexErrorHandler();
  const [isPending, setIsPending] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("");

  const createOrganization = useMutation(
    api.organizer.organization.createOrganization
  );

  const isValid = name.trim().length >= 2 && type !== "";

  const handleSubmit = async () => {
    if (!isValid) return;

    try {
      setIsPending(true);
      await createOrganization({ name: name.trim(), type });
      toast.success("Organization created successfully");
      onOpenChange(false);
      setName("");
      setType("");
    } catch (error) {
      handleError(error);
    } finally {
      setIsPending(false);
    }
  };

  const handleClose = () => {
    if (!isPending) {
      onOpenChange(false);
      setName("");
      setType("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Organization</DialogTitle>
          <DialogDescription>
            Create a new organization to manage tests and team members
            separately.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Organization Name</Label>
            <Input
              id="name"
              placeholder="Enter organization name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label>Organization Type</Label>
            <div className="grid grid-cols-2 gap-2">
              {orgTypes.map((orgType) => (
                <button
                  key={orgType.id}
                  type="button"
                  onClick={() => setType(orgType.id)}
                  disabled={isPending}
                  className={cn(
                    "relative flex items-center gap-3 p-3 rounded-lg border text-left transition-all duration-150",
                    type === orgType.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-border/80 hover:bg-muted/50",
                    isPending && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <div
                    className={cn(
                      "flex-shrink-0",
                      type === orgType.id
                        ? "text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    {orgType.icon}
                  </div>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      type === orgType.id
                        ? "text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {orgType.label}
                  </span>
                  {type === orgType.id && (
                    <div className="absolute top-2 right-2 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                      <CheckIcon
                        size={10}
                        className="text-primary-foreground"
                        weight="bold"
                      />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || isPending}>
            {isPending && (
              <CircleNotchIcon size={16} className="animate-spin mr-2" />
            )}
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
