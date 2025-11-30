import React from 'react';
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BriefcaseIcon } from "@phosphor-icons/react/dist/csr/Briefcase";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { PenNibIcon } from "@phosphor-icons/react/dist/csr/PenNib";
import { StorefrontIcon } from "@phosphor-icons/react/dist/csr/Storefront";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { cn } from '@/lib/utils';

interface OrganizationTypeStepProps {
  value: string;
  onChange: (value: string) => void;
}

interface OrgTypeOption {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const orgTypes: OrgTypeOption[] = [
  {
    id: 'school',
    label: 'School',
    icon: <GraduationCapIcon size={20} weight="duotone" />,
  },
  {
    id: 'company',
    label: 'Company',
    icon: <BriefcaseIcon size={20} weight="duotone" />,
  },
  {
    id: 'startup',
    label: 'Startup',
    icon: <RocketIcon size={20} weight="duotone" />,
  },
  {
    id: 'course',
    label: 'Digital Course',
    icon: <BookOpenIcon size={20} weight="duotone" />,
  },
  {
    id: 'freelancer',
    label: 'Freelancer',
    icon: <PenNibIcon size={20} weight="duotone" />,
  },
  {
    id: 'other',
    label: 'Other',
    icon: <StorefrontIcon size={20} weight="duotone" />,
  }
];

const OrganizationTypeStep: React.FC<OrganizationTypeStepProps> = ({ value, onChange }) => {
  return (
    <div className="grid grid-cols-2 gap-2">
      {orgTypes.map((type) => (
        <button
          key={type.id}
          type="button"
          onClick={() => onChange(type.id)}
          className={cn(
            "relative flex items-center gap-3 p-3 rounded-lg border text-left transition-all duration-150",
            value === type.id
              ? "border-primary bg-primary/5"
              : "border-border hover:border-border/80 hover:bg-muted/50"
          )}
        >
          <div className={cn(
            "flex-shrink-0",
            value === type.id ? "text-primary" : "text-muted-foreground"
          )}>
            {type.icon}
          </div>
          <span className={cn(
            "text-sm font-medium",
            value === type.id ? "text-foreground" : "text-muted-foreground"
          )}>
            {type.label}
          </span>
          {value === type.id && (
            <div className="absolute top-2 right-2 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
              <CheckIcon size={10} className="text-primary-foreground" weight="bold" />
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

export default OrganizationTypeStep;
