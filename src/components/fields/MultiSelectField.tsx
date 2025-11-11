import React from 'react';
import { FormField } from '../../types/form';

interface MultiSelectFieldProps {
  field: FormField;
  value: string[];
  onChange: (value: string[]) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const MultiSelectField: React.FC<MultiSelectFieldProps> = ({
  field,
  value = [],
  onChange,
  onBlur,
  error,
  touched,
  disabled
}) => {
  const handleOptionChange = (optionValue: string, checked: boolean) => {
    if (checked) {
      onChange([...value, optionValue]);
    } else {
      onChange(value.filter(v => v !== optionValue));
    }
  };

  return (
    <div className={`field-container ${field.width || 'full'}`}>
      <label className="field-label">
        {field.label}
        {field.required && <span className="required">*</span>}
      </label>
      {field.description && (
        <p className="field-description">{field.description}</p>
      )}
      <div className="multiselect-container">
        {field.options?.map((option) => (
          <label key={option.value} className="multiselect-option">
            <input
              type="checkbox"
              checked={value.includes(option.value)}
              onChange={(e) => handleOptionChange(option.value, e.target.checked)}
              onBlur={onBlur}
              disabled={disabled}
              className="multiselect-checkbox"
            />
            <span className="multiselect-label">{option.label}</span>
          </label>
        ))}
      </div>
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default MultiSelectField;

