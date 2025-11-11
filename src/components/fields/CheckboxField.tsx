import React from 'react';
import { FormField } from '../../types/form';

interface CheckboxFieldProps {
  field: FormField;
  value: boolean;
  onChange: (value: boolean) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const CheckboxField: React.FC<CheckboxFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled
}) => {
  return (
    <div className={`field-container ${field.width || 'full'}`}>
      <label className="checkbox-label">
        <input
          type="checkbox"
          id={field.name}
          name={field.name}
          checked={value || false}
          onChange={(e) => onChange(e.target.checked)}
          onBlur={onBlur}
          disabled={disabled}
          className={`field-checkbox ${error && touched ? 'error' : ''} ${field.className || ''}`}
        />
        <span className="checkbox-text">
          {field.label}
          {field.required && <span className="required">*</span>}
        </span>
      </label>
      {field.description && (
        <p className="field-description">{field.description}</p>
      )}
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default CheckboxField;

