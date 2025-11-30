import React, { useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    <div className="space-y-2">
      <Label htmlFor="fullName" className="text-xs font-medium text-muted-foreground">
        Full name
      </Label>
      <Input
        ref={inputRef}
        id="fullName"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter your full name"
        autoComplete="name"
      />
      {value && value.length < 3 && (
        <p className="text-xs text-muted-foreground mt-1.5">
          At least 3 characters required
        </p>
      )}
    </div>
  );
};

export default NameStep;
