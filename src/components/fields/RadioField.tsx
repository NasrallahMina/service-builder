import React from 'react';
import { FormField } from '../../types/form';

interface RadioFieldProps {
  field: FormField;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const RadioField: React.FC<RadioFieldProps> = ({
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
      <fieldset className="radio-fieldset">
        <legend className="field-label">
          {field.label}
          {field.required && <span className="required">*</span>}
        </legend>
        {field.description && (
          <p className="field-description">{field.description}</p>
        )}
        <div className="radio-group">
          {field.options?.map((option) => (
            <label key={option.value} className="radio-option">
              <input
                type="radio"
                name={field.name}
                value={option.value}
                checked={value === option.value}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                disabled={disabled}
                className={`field-radio ${error && touched ? 'error' : ''}`}
              />
              <span className="radio-label">{option.label}</span>
            </label>
          ))}
        </div>
        {error && touched && <span className="field-error">{error}</span>}
      </fieldset>
    </div>
  );
};

export default RadioField;

