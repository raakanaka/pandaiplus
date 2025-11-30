import React, { useState } from "react";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { cn } from "@/lib/utils";

interface Organization {
  _id: Id<"organization">;
  name: string;
  image?: string;
  type: string;
  role: "owner" | "admin";
  organizerId: Id<"organizer">;
}

interface SelectOrganizationStepProps {
  organizations: Organization[];
  onCreateNew: () => void;
}

const SelectOrganizationStep: React.FC<SelectOrganizationStepProps> = ({
  organizations,
  onCreateNew,
}) => {
  const [selectedOrgId, setSelectedOrgId] = useState<Id<"organization"> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const switchOrganization = useMutation(api.organizer.organization.switchOrganization);

  const handleSelect = async () => {
    if (!selectedOrgId) return;

    setIsLoading(true);
    try {
      await switchOrganization({ organizationId: selectedOrgId });
    } catch (error) {
      console.error("Failed to switch organization:", error);
    }
    setIsLoading(false);
  };

  const getOrgTypeLabel = (type: string): string => {
    const types: Record<string, string> = {
      school: "School",
      company: "Company",
      startup: "Startup",
      course: "Digital Course",
      freelancer: "Freelancer",
      other: "Other",
    };
    return types[type] || type;
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {organizations.map((org) => (
          <button
            key={org._id}
            type="button"
            onClick={() => setSelectedOrgId(org._id)}
            className={cn(
              "relative w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all duration-150",
              selectedOrgId === org._id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-border/80 hover:bg-muted/50"
            )}
          >
            {org.image ? (
              <img
                src={org.image}
                alt={org.name}
                className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground font-medium text-sm flex-shrink-0">
                {org.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className={cn(
                "text-sm font-medium truncate",
                selectedOrgId === org._id ? "text-foreground" : "text-foreground"
              )}>
                {org.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {getOrgTypeLabel(org.type)} · {org.role === "owner" ? "Owner" : "Admin"}
              </p>
            </div>
            {selectedOrgId === org._id && (
              <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                <CheckIcon size={12} className="text-primary-foreground" weight="bold" />
              </div>
            )}
          </button>
        ))}
      </div>

      <Button
        onClick={handleSelect}
        disabled={!selectedOrgId || isLoading}
        loading={isLoading}
        size="lg"
        className="w-full gap-2"
      >
        Continue
        <ArrowRightIcon size={16} weight="bold" />
      </Button>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/60" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-[11px] uppercase tracking-wider text-muted-foreground/60">
            or
          </span>
        </div>
      </div>

      <Button
        onClick={onCreateNew}
        variant="outline"
        size="lg"
        className="w-full gap-2"
      >
        <PlusIcon size={16} weight="bold" />
        Create new organization
      </Button>
    </div>
  );
};

export default SelectOrganizationStep;
