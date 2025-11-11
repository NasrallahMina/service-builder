import React from 'react';
import { FormField } from '../../types/form';

interface DateFieldProps {
  field: FormField;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const DateField: React.FC<DateFieldProps> = ({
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
        type="date"
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        min={field.min?.toString()}
        max={field.max?.toString()}
        className={`field-input ${error && touched ? 'error' : ''} ${field.className || ''}`}
      />
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default DateField;

