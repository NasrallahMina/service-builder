import React from 'react';
import { FormField } from '../../types/form';

interface SelectFieldProps {
  field: FormField;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const SelectField: React.FC<SelectFieldProps> = ({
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
      <select
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        className={`field-select ${error && touched ? 'error' : ''} ${field.className || ''}`}
      >
        <option value="">{field.placeholder || 'Select an option'}</option>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default SelectField;

