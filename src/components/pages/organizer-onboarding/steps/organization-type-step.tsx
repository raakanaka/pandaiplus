import React from 'react';
import { motion } from 'motion/react';
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BriefcaseIcon } from "@phosphor-icons/react/dist/csr/Briefcase";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { PenNibIcon } from "@phosphor-icons/react/dist/csr/PenNib";
import { StorefrontIcon } from "@phosphor-icons/react/dist/csr/Storefront";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";

interface OrganizationTypeStepProps {
  value: string;
  onChange: (value: string) => void;
}

interface OrgTypeOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const orgTypes: OrgTypeOption[] = [
  {
    id: 'school',
    label: 'School',
    icon: <GraduationCapIcon size={24} />,
    description: 'Educational institution'
  },
  {
    id: 'company',
    label: 'Company',
    icon: <BriefcaseIcon size={24} />,
    description: 'Established business'
  },
  {
    id: 'startup',
    label: 'Startup',
    icon: <RocketIcon size={24} />,
    description: 'New business venture'
  },
  {
    id: 'course',
    label: 'Digital Course',
    icon: <BookOpenIcon size={24} />,
    description: 'Online education'
  },
  {
    id: 'freelancer',
    label: 'Freelancer',
    icon: <PenNibIcon size={24} />,
    description: 'Independent professional'
  },
  {
    id: 'other',
    label: 'Other',
    icon: <StorefrontIcon size={24} />,
    description: 'Not listed above'
  }
];

const OrganizationTypeStep: React.FC<OrganizationTypeStepProps> = ({ value, onChange }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {orgTypes.map((type) => (
        <motion.div
          key={type.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onChange(type.id)}
          className={`relative p-4 rounded-xl border-2 cursor-pointer transition-colors ${
            value === type.id
              ? 'border-primary bg-primary/10'
              : 'border-border hover:border-border/80'
          }`}
        >
          {value === type.id && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center"
            >
              <CheckIcon size={12} className="text-primary-foreground" />
            </motion.div>
          )}
          <div className={`mb-2 ${value === type.id ? 'text-primary' : 'text-muted-foreground'}`}>
            {type.icon}
          </div>
          <h3 className="font-medium text-foreground">{type.label}</h3>
          <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default OrganizationTypeStep;