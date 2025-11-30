import React, { useState } from "react";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";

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
    <div className="space-y-6">
      <div className="space-y-3">
        {organizations.map((org) => (
          <motion.div
            key={org._id}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setSelectedOrgId(org._id)}
            className={`relative p-4 rounded-xl border-2 cursor-pointer transition-colors ${
              selectedOrgId === org._id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-border/80"
            }`}
          >
            {selectedOrgId === org._id && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-3 right-3 w-5 h-5 bg-primary rounded-full flex items-center justify-center"
              >
                <CheckIcon size={12} className="text-primary-foreground" />
              </motion.div>
            )}
            <div className="flex items-center gap-3">
              {org.image ? (
                <img
                  src={org.image}
                  alt={org.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground font-medium">
                  {org.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground truncate">{org.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {getOrgTypeLabel(org.type)} · {org.role === "owner" ? "Owner" : "Admin"}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="pt-2">
        <Button
          onClick={handleSelect}
          disabled={!selectedOrgId || isLoading}
          loading={isLoading}
          size="lg"
          className="w-full gap-2"
        >
          Continue <ArrowRightIcon size={18} />
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or</span>
        </div>
      </div>

      <Button
        onClick={onCreateNew}
        variant="outline"
        size="lg"
        className="w-full gap-2"
      >
        <PlusIcon size={18} /> Create New Organization
      </Button>
    </div>
  );
};

export default SelectOrganizationStep;
