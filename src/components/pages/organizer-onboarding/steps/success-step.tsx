import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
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
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-8"
    >
      <div>
        <div className="flex items-center gap-3 mb-4">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center"
          >
            <SparkleIcon size={24} />
          </motion.div>
          <div>
            <h1 className="text-3xl font-semibold text-foreground">All set!</h1>
          </div>
        </div>
        <p className="text-muted-foreground text-base">
          Your workspace is ready. Let's start creating amazing tests for{" "}
          <span className="font-medium text-foreground">{formData.organizationName}</span>.
        </p>
      </div>

      <div className="space-y-3 py-4">
        <div className="flex items-center gap-3">
          <div className="text-muted-foreground text-sm min-w-24">Name</div>
          <div className="text-foreground font-medium">{formData.fullName}</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-muted-foreground text-sm min-w-24">Organization</div>
          <div className="text-foreground font-medium">{formData.organizationName}</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-muted-foreground text-sm min-w-24">Type</div>
          <div className="text-foreground font-medium">
            {getOrgTypeLabel(formData.organizationType)}
          </div>
        </div>
      </div>

      <Button
        disabled={isLoading}
        loading={isLoading}
        size="lg"
        className="w-full gap-2"
        onClick={() => onComplete()}
      >
        Continue to Dashboard <ArrowRightIcon size={18} />
      </Button>
    </motion.div>
  );
};

export default SuccessStep;
