import React from 'react';
import { FormField } from '../../types/form';

interface PasswordFieldProps {
  field: FormField;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const PasswordField: React.FC<PasswordFieldProps> = ({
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
      <label htmlFor={field.name} className="field-label">
        {field.label}
        {field.required && <span className="required">*</span>}
      </label>
      {field.description && (
        <p className="field-description">{field.description}</p>
      )}
      <input
        type="password"
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={field.placeholder}
        disabled={disabled}
        className={`field-input ${error && touched ? 'error' : ''} ${field.className || ''}`}
      />
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default PasswordField;

