import { ValidationRule, FormField, FormData } from '../types/form';

export interface ValidationResult {
  isValid: boolean;
  errors: { [key: string]: string };
}

export const validateField = (field: FormField, value: any): string | null => {
  const validations = field.validations || [];

  if (field.required && !validations.some(validation => validation.type === 'required')) {
    const requiredMessage =
      field.label ?
        `${field.label} is required` :
        'This field is required';

    const requiredError = validateRule(
      { type: 'required', message: requiredMessage },
      value,
      field
    );

    if (requiredError) {
      return requiredError;
    }
  }

  for (const rule of field.validations) {
    const error = validateRule(rule, value, field);
    if (error) {
      return error;
    }
  }
  return null;
};

export const validateRule = (rule: ValidationRule, value: any, field: FormField): string | null => {
  switch (rule.type) {
    case 'required':
      if (!hasContent(value)) {
        return rule.message;
      }
      break;

    case 'minLength':
      if (typeof value === 'string' && value.length < rule.value) {
        return rule.message;
      }
      break;

    case 'maxLength':
      if (typeof value === 'string' && value.length > rule.value) {
        return rule.message;
      }
      break;

    case 'min':
      if (typeof value === 'number' && value < rule.value) {
        return rule.message;
      }
      break;

    case 'max':
      if (typeof value === 'number' && value > rule.value) {
        return rule.message;
      }
      break;

    case 'pattern':
      if (typeof value === 'string' && rule.value) {
        const regex = new RegExp(rule.value);
        if (!regex.test(value)) {
          return rule.message;
        }
      }
      break;

    case 'email':
      if (typeof value === 'string' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return rule.message;
        }
      }
      break;

    case 'url':
      if (typeof value === 'string' && value) {
        try {
          new URL(value);
        } catch {
          return rule.message;
        }
      }
      break;

    case 'custom':
      if (rule.customFunction) {
        try {
          // In a real application, you would execute the custom function safely
          // For now, we'll just return null (no error)
          return null;
        } catch (error) {
          // eslint-disable-next-line no-unreachable
          return rule.message;
        }
      }
      break;

    default:
      break;
  }

  return null;
};

const hasContent = (value: any) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

export const validateForm = (fields: FormField[], data: FormData): ValidationResult => {
  const errors: { [key: string]: string } = {};
  let isValid = true;

  for (const field of fields) {
    if (field.visible && !field.disabled) {
      const value = data[field.name];
      const error = validateField(field, value);
      
      if (error) {
        errors[field.name] = error;
        isValid = false;
      }
    }
  }

  return { isValid, errors };
};

export const getFieldValue = (field: FormField, data: FormData): any => {
  const value = data[field.name];
  
  if (value === undefined || value === null) {
    return field.defaultValue || getDefaultValueForType(field.type);
  }
  
  return value;
};

export const getDefaultValueForType = (type: string): any => {
  switch (type) {
    case 'text':
    case 'textarea':
    case 'email':
    case 'password':
    case 'select':
    case 'date':
    case 'datetime':
    case 'time':
    case 'file':
    case 'hidden':
    case 'section':
    case 'divider':
      return '';
    case 'number':
      return 0;
    case 'checkbox':
      return false;
    case 'multiselect':
    case 'radio':
      return [];
    default:
      return '';
  }
};


