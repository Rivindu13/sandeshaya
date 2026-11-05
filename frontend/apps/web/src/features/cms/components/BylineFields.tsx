import React from "react";
import { Input } from "@/components/ui";

export interface BylineFieldsProps {
  photographerName: string;
  photographerCredit: string;
  onPhotographerNameChange: (val: string) => void;
  onPhotographerCreditChange: (val: string) => void;
}

export const BylineFields: React.FC<BylineFieldsProps> = ({
  photographerName,
  photographerCredit,
  onPhotographerNameChange,
  onPhotographerCreditChange,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4">
      <Input
        label="Photographer Name"
        placeholder="e.g. Ruwan Weerasinghe"
        value={photographerName}
        onChange={(e) => onPhotographerNameChange(e.target.value)}
      />
      <Input
        label="Photo Credit / Agency"
        placeholder="e.g. Sandeshaya Media Pool / Associated Press"
        value={photographerCredit}
        onChange={(e) => onPhotographerCreditChange(e.target.value)}
      />
    </div>
  );
};
