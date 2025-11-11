import React from 'react';
import { FormField } from '../../types/form';
import TextField from './TextField';
import TextareaField from './TextareaField';
import NumberField from './NumberField';
import EmailField from './EmailField';
import PasswordField from './PasswordField';
import SelectField from './SelectField';
import MultiSelectField from './MultiSelectField';
import CheckboxField from './CheckboxField';
import RadioField from './RadioField';
import DateField from './DateField';
import DateTimeField from './DateTimeField';
import TimeField from './TimeField';
import FileField from './FileField';
import HiddenField from './HiddenField';
import SectionField from './SectionField';
import DividerField from './DividerField';

interface FieldRendererProps {
  field: FormField;
  value: any;
  onChange: (name: string, value: any) => void;
  onBlur: (name: string) => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
}

const FieldRenderer: React.FC<FieldRendererProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
  disabled = false
}) => {
  const handleChange = (newValue: any) => {
    onChange(field.name, newValue);
  };

  const handleBlur = () => {
    onBlur(field.name);
  };

  const commonProps = {
    field,
    value,
    onChange: handleChange,
    onBlur: handleBlur,
    error,
    touched,
    disabled: disabled || field.disabled
  };

  switch (field.type) {
    case 'text':
      return <TextField {...commonProps} />;
    case 'textarea':
      return <TextareaField {...commonProps} />;
    case 'number':
      return <NumberField {...commonProps} />;
    case 'email':
      return <EmailField {...commonProps} />;
    case 'password':
      return <PasswordField {...commonProps} />;
    case 'select':
      return <SelectField {...commonProps} />;
    case 'multiselect':
      return <MultiSelectField {...commonProps} />;
    case 'checkbox':
      return <CheckboxField {...commonProps} />;
    case 'radio':
      return <RadioField {...commonProps} />;
    case 'date':
      return <DateField {...commonProps} />;
    case 'datetime':
      return <DateTimeField {...commonProps} />;
    case 'time':
      return <TimeField {...commonProps} />;
    case 'file':
      return <FileField {...commonProps} />;
    case 'hidden':
      return <HiddenField {...commonProps} />;
    case 'section':
      return <SectionField {...commonProps} />;
    case 'divider':
      return <DividerField {...commonProps} />;
    default:
      return <div>Unknown field type: {field.type}</div>;
  }
};

export default FieldRenderer;

