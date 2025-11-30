import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import type { FormData } from "../index";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { Button } from "@/components/ui/button";

interface SuccessStepProps {
  formData: FormData;
}

const SuccessStep: React.FC<SuccessStepProps> = ({ formData }) => {
  const [isLoading, setIsLoading] = useState(false);
  const submitOnBoarding = useMutation(
    api.organizer.profile.createInitialOrganization
  );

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

  const onComplete = async () => {
    setIsLoading(true);
    await submitOnBoarding({
      fullName: formData.fullName,
      organizationName: formData.organizationName,
      organizationType: formData.organizationType,
    });
    setIsLoading(false);
  };

  return (
    <div className="text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        className="mb-6"
      >
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
          <CheckCircleIcon size={28} weight="duotone" />
        </div>
        <h1 className="text-xl font-medium tracking-tight mb-2">
          You're all set!
        </h1>
        <p className="text-sm text-muted-foreground">
          Your workspace is ready to go
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="bg-muted/50 rounded-lg p-4 mb-6 text-left"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Name</span>
            <span className="text-sm font-medium">{formData.fullName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Organization</span>
            <span className="text-sm font-medium">{formData.organizationName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Type</span>
            <span className="text-sm font-medium">
              {getOrgTypeLabel(formData.organizationType)}
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Button
          disabled={isLoading}
          loading={isLoading}
          size="lg"
          className="w-full gap-2"
          onClick={() => onComplete()}
        >
          Continue to Dashboard
          <ArrowRightIcon size={16} weight="bold" />
        </Button>
      </motion.div>
    </div>
  );
};

export default SuccessStep;
