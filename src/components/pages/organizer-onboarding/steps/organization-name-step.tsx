import React, { useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    <div className="space-y-2">
      <Label htmlFor="orgName" className="text-xs font-medium text-muted-foreground">
        Organization name
      </Label>
      <Input
        ref={inputRef}
        id="orgName"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Acme Inc."
        autoComplete="organization"
      />
      {value && value.length < 2 && (
        <p className="text-xs text-muted-foreground mt-1.5">
          At least 2 characters required
        </p>
      )}
    </div>
  );
};

export default OrganizationNameStep;
