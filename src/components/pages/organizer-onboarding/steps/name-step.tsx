import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { Input } from '@/components/ui/input';

interface NameStepProps {
  value: string;
  onChange: (value: string) => void;
}

const NameStep: React.FC<NameStepProps> = ({ value, onChange }) => {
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
          <UserIcon size={20} />
        </div>
        <Input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter your full name"
          className="pl-10 h-11"
          autoComplete="name"
        />
      </div>

      {value && value.length < 3 && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="text-warning-foreground text-sm"
        >
          Please enter your full name (at least 3 characters)
        </motion.p>
      )}
    </div>
  );
};

export default NameStep;