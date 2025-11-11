import React from 'react';
import { FormField } from '../../types/form';

interface HiddenFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const HiddenField: React.FC<HiddenFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  disabled = false
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <input
      type="hidden"
      name={field.name}
      value={value || ''}
      onChange={handleChange}
      onBlur={onBlur}
      disabled={disabled}
      data-testid={`hidden-${field.name}`}
    />
  );
};

export default HiddenField;
