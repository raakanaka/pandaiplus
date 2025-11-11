import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { Input } from '@/components/ui/input';

interface OrganizationNameStepProps {
  value: string;
  onChange: (value: string) => void;
}

const OrganizationNameStep: React.FC<OrganizationNameStepProps> = ({ value, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10">
          <BuildingsIcon size={20} />
        </div>
        <Input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter your organization name"
          className="pl-10 h-11"
          autoComplete="organization"
        />
      </div>

      {value && value.length < 2 && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="text-warning-foreground text-sm"
        >
          Please enter a valid organization name
        </motion.p>
      )}
    </div>
  );
};

export default OrganizationNameStep;