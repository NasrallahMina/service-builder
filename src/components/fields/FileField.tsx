import React from 'react';
import { FormField } from '../../types/form';

interface FileFieldProps {
  field: FormField;
  value: FileList | null;
  onChange: (value: FileList | null) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const FileField: React.FC<FileFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.files);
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
        type="file"
        id={field.name}
        name={field.name}
        onChange={handleFileChange}
        onBlur={onBlur}
        disabled={disabled}
        accept={field.accept}
        multiple={field.multiple}
        className={`field-input ${error && touched ? 'error' : ''} ${field.className || ''}`}
      />
      {value && value.length > 0 && (
        <div className="file-list">
          {Array.from(value).map((file, index) => (
            <div key={index} className="file-item">
              {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </div>
          ))}
        </div>
      )}
      {error && touched && <span className="field-error">{error}</span>}
    </div>
  );
};

export default FileField;

