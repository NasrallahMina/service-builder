import React from 'react';
import { FormField } from '../../types/form';

interface NumberFieldProps {
  field: FormField;
  value: number;
  onChange: (value: number) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const NumberField: React.FC<NumberFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numValue = parseFloat(e.target.value);
    onChange(isNaN(numValue) ? 0 : numValue);
  };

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
        type="number"
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={handleChange}
        onBlur={onBlur}
        placeholder={field.placeholder}
        disabled={disabled}
        min={field.min}
        max={field.max}
        step={field.step}
        className={`field-input ${error && touched ? 'error' : ''} ${field.className || ''}`}
      />
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default NumberField;

