import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import NameStep from './steps/name-step';
import OrganizationNameStep from './steps/organization-name-step';
import OrganizationTypeStep from './steps/organization-type-step';
import SuccessStep from './steps/success-step';
import SelectOrganizationStep from './steps/select-organization-step';
import { Button } from '@/components/ui/button';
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
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-semibold text-foreground mb-2">
              Welcome back
            </h1>
            <p className="text-muted-foreground text-base">
              Select an organization to continue.
            </p>
          </div>
          <SelectOrganizationStep
            organizations={existingOrganizations}
            onCreateNew={() => setMode('create')}
          />
        </motion.div>
      </div>
    );
  }

  // Handle "create new organization" mode
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {step <= 3 && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-semibold text-foreground mb-2">
                  {step === 1 && "Welcome"}
                  {step === 2 && "Your Organization"}
                  {step === 3 && "Organization Type"}
                </h1>
                <p className="text-muted-foreground text-base">
                  {step === 1 && "Let's get to know you better."}
                  {step === 2 && "Tell us about your organization."}
                  {step === 3 && "What best describes your organization?"}
                </p>
              </div>
              <div className="flex space-x-1">
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    className={`h-2 rounded-full ${
                      i <= step ? 'bg-primary' : 'bg-muted'
                    }`}
                    initial={{ width: i === step ? 12 : 24 }}
                    animate={{ width: i === step ? 24 : 12 }}
                    style={{ marginRight: '4px' }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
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
          <div className="mt-8 flex justify-between gap-4">
            {step > 1 ? (
              <Button
                onClick={prevStep}
                variant="ghost"
                size="lg"
                className="gap-1"
              >
                <CaretLeftIcon size={18} />
                Back
              </Button>
            ) : hasExistingOrgs ? (
              <Button
                onClick={() => setMode('select')}
                variant="ghost"
                size="lg"
                className="gap-1"
              >
                <CaretLeftIcon size={18} />
                Back
              </Button>
            ) : (
              <div /> // Empty div for flex spacing
            )}

            <Button
              onClick={nextStep}
              disabled={!isStepValid()}
              variant={isStepValid() ? 'default' : 'secondary'}
              size="lg"
              className="gap-1"
            >
              {step === 3 ? (
                <>
                  Complete <CheckIcon size={18} />
                </>
              ) : (
                <>
                  Continue <CaretRightIcon size={18} />
                </>
              )}
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default OrganizerOnboarding;