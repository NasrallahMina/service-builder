import React from 'react';
import { FormField } from '../../types/form';

interface SectionFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const SectionField: React.FC<SectionFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled
}) => {
  return (
    <div className="section-field">
      <h3 className="section-title">{field.label}</h3>
      {field.description && (
        <p className="section-description">{field.description}</p>
      )}
    </div>
  );
};

export default SectionField;


