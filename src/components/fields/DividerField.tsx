import React from 'react';
import { FormField } from '../../types/form';

interface DividerFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const DividerField: React.FC<DividerFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled
}) => {
  return (
    <div className="divider-field">
      <hr className="field-divider" />
      {field.label && (
        <span className="divider-label">{field.label}</span>
      )}
    </div>
  );
};

export default DividerField;


