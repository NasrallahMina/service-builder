import React from 'react';
import { FormField } from '../../types/form';

interface TextareaFieldProps {
  field: FormField;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const TextareaField: React.FC<TextareaFieldProps> = ({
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
      <textarea
        id={field.name}
        name={field.name}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={field.placeholder}
        disabled={disabled}
        rows={field.rows || 4}
        className={`field-textarea ${error && touched ? 'error' : ''} ${field.className || ''}`}
      />
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default TextareaField;

