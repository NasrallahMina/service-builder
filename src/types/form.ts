export type FieldType = 
  | 'text'
  | 'textarea'
  | 'number'
  | 'email'
  | 'password'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'radio'
  | 'date'
  | 'datetime'
  | 'time'
  | 'file'
  | 'hidden'
  | 'section'
  | 'divider';

export type ValidationType = 
  | 'required'
  | 'minLength'
  | 'maxLength'
  | 'min'
  | 'max'
  | 'pattern'
  | 'email'
  | 'url'
  | 'custom';

export interface ValidationRule {
  type: ValidationType;
  value?: any;
  message: string;
  customFunction?: string;
}

export interface LookupConfig {
  type: 'static' | 'api' | 'database';
  source: string;
  valueField: string;
  labelField: string;
  filterField?: string;
  filterValue?: string;
}

export interface BusinessRule {
  id: string;
  name: string;
  condition: {
    field: string;
    operator: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan' | 'isEmpty' | 'isNotEmpty';
    value: any;
  };
  actions: {
    type: 'show' | 'hide' | 'enable' | 'disable' | 'setValue' | 'setRequired';
    target: string;
    value?: any;
  }[];
}

export interface FormField {
  id: string;
  type: FieldType;
  name: string;
  label: string;
  placeholder?: string;
  description?: string;
  defaultValue?: any;
  required: boolean;
  disabled: boolean;
  visible: boolean;
  order: number;
  
  // Field-specific properties
  options?: { value: string; label: string }[]; // for select, radio, checkbox
  multiple?: boolean; // for select
  min?: number; // for number, date
  max?: number; // for number, date
  step?: number; // for number
  accept?: string; // for file
  rows?: number; // for textarea
  optionsSource?: 'static' | 'lookup';
  
  // Validation
  validations: ValidationRule[];
  
  // Lookup configuration
  lookup?: LookupConfig;
  
  // Styling
  width?: 'full' | 'half' | 'third' | 'quarter';
  className?: string;
  
  // Conditional logic
  businessRules: BusinessRule[];

  // Grid layout placement
  grid?: {
    layoutId: string;
    columnId: string;
    order: number;
  };
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  order: number;
  fields: FormField[];
  visible: boolean;
  businessRules: BusinessRule[];
  layouts: SectionGridLayout[];
}

export interface SectionGridLayout {
  id: string;
  title?: string;
  columns: SectionGridColumn[];
  gap?: 'none' | 'sm' | 'md' | 'lg';
}

export interface SectionGridColumn {
  id: string;
  width: number; // out of 12
  title?: string;
}

export interface FormConfig {
  id: string;
  name: string;
  description?: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  sections: FormSection[];
  businessRules: BusinessRule[];
  settings: {
    submitText: string;
    resetText: string;
    showProgress: boolean;
    allowSave: boolean;
    theme: 'default' | 'modern' | 'minimal';
  };
}

export interface FormData {
  [key: string]: any;
}

export interface FormState {
  config: FormConfig;
  data: FormData;
  errors: { [key: string]: string };
  touched: { [key: string]: boolean };
  isValid: boolean;
  isSubmitting: boolean;
}

