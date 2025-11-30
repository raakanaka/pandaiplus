import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import NameStep from './steps/name-step';
import OrganizationNameStep from './steps/organization-name-step';
import OrganizationTypeStep from './steps/organization-type-step';
import SuccessStep from './steps/success-step';
import SelectOrganizationStep from './steps/select-organization-step';
import SelectOrganizationStep from './steps/select-organization-step';
import { Button } from '@/components/ui/button';
import type { Id } from '@convex/_generated/dataModel';
import type { Id } from '@convex/_generated/dataModel';

export interface FormData {
  fullName: string;
  organizationName: string;
  organizationType: string;
}

interface ExistingOrganization {
  _id: Id<"organization">;
  name: string;
  image?: string;
  type: string;
  role: "owner" | "admin";
  organizerId: Id<"organizer">;
}

interface OrganizerOnboardingProps {
  defaultFullname?: string;
  existingOrganizations?: ExistingOrganization[];
}

const stepInfo = {
  1: {
    title: "Welcome",
    subtitle: "Let's get to know you better"
  },
  2: {
    title: "Your organization",
    subtitle: "What's the name of your organization?"
  },
  3: {
    title: "Organization type",
    subtitle: "What best describes your organization?"
  }
};

const OrganizerOnboarding = ({ defaultFullname, existingOrganizations = [] }: OrganizerOnboardingProps) => {
  const hasExistingOrgs = existingOrganizations.length > 0;
  const [mode, setMode] = useState<'select' | 'create'>(hasExistingOrgs ? 'select' : 'create');
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    fullName: defaultFullname || '',
    organizationName: '',
    organizationType: '',
  });

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    setStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setStep((prev) => prev - 1);
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.fullName.trim().length >= 3;
      case 2:
        return formData.organizationName.trim().length >= 2;
      case 3:
        return !!formData.organizationType;
      default:
        return true;
    }
  };

  // Handle "select existing organization" mode
  if (mode === 'select' && hasExistingOrgs) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          className="w-full max-w-[400px] mx-auto px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center mb-8"
          >
            <h1 className="text-xl font-medium tracking-tight mb-2">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground">
              Select an organization to continue
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <SelectOrganizationStep
              organizations={existingOrganizations}
              onCreateNew={() => setMode('create')}
            />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Handle "create new organization" mode
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        className="w-full max-w-[400px] mx-auto px-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {step <= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-xl font-medium tracking-tight mb-1">
                  {stepInfo[step as keyof typeof stepInfo].title}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {stepInfo[step as keyof typeof stepInfo].subtitle}
                </p>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i <= step ? 'bg-primary w-6' : 'bg-muted w-3'
                      }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {step === 1 && (
              <NameStep
                value={formData.fullName}
                onChange={(value) => updateFormData('fullName', value)}
              />
            )}
            {step === 2 && (
              <OrganizationNameStep
                value={formData.organizationName}
                onChange={(value) => updateFormData('organizationName', value)}
              />
            )}
            {step === 3 && (
              <OrganizationTypeStep
                value={formData.organizationType}
                onChange={(value) => updateFormData('organizationType', value)}
              />
            )}
            {step === 4 && <SuccessStep formData={formData} />}
          </motion.div>
        </AnimatePresence>

        {step < 4 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-8 flex justify-between gap-4"
          >
            {step > 1 ? (
              <Button
                onClick={prevStep}
                variant="ghost"
                size="lg"
              >
                <CaretLeftIcon size={16} weight="bold" />
                Back
              </Button>
            ) : hasExistingOrgs ? (
              <Button
                onClick={() => setMode('select')}
                variant="ghost"
                size="lg"
              >
                <CaretLeftIcon size={16} weight="bold" />
                Back
              </Button>
            ) : (
              <div />
            )}

            <Button
              onClick={nextStep}
              disabled={!isStepValid()}
              size="lg"
            >
              {step === 3 ? 'Complete' : 'Continue'}
              <CaretRightIcon size={16} weight="bold" />
            </Button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default OrganizerOnboarding;
