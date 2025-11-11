import { FormConfig, FormSection } from '../types/form';

export const exportFormConfig = (config: FormConfig): string => {
  const exportData = {
    ...config,
    exportedAt: new Date().toISOString(),
    version: '1.0.0'
  };
  
  return JSON.stringify(exportData, null, 2);
};

export const importFormConfig = (jsonString: string): FormConfig => {
  try {
    const data = JSON.parse(jsonString);
    
    // Validate the imported data structure
    if (!data.id || !data.name || !data.sections) {
      throw new Error('Invalid form configuration format');
    }
    
    // Ensure all required fields are present
    const config: FormConfig = {
      id: data.id,
      name: data.name,
      description: data.description || '',
      version: data.version || '1.0.0',
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sections: (data.sections || []).map((section: FormSection) => ({
        ...section,
        layouts: section.layouts || [],
        fields: (section.fields || []).map(field => ({
          ...field,
          grid: field.grid,
          optionsSource: field.optionsSource || (field.lookup ? 'lookup' : 'static')
        }))
      })),
      businessRules: data.businessRules || [],
      settings: {
        submitText: data.settings?.submitText || 'Submit',
        resetText: data.settings?.resetText || 'Reset',
        showProgress: data.settings?.showProgress || true,
        allowSave: data.settings?.allowSave || true,
        theme: data.settings?.theme || 'default'
      }
    };
    
    return config;
  } catch (error) {
    throw new Error(`Failed to import form configuration: ${error}`);
  }
};

export const downloadFormConfig = (config: FormConfig, filename?: string) => {
  const jsonString = exportFormConfig(config);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `${config.name.replace(/\s+/g, '_')}_form.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (fallbackError) {
      document.body.removeChild(textArea);
      return false;
    }
  }
};

export const generateFormSchema = (config: FormConfig): any => {
  const schema: any = {
    type: 'object',
    properties: {},
    required: []
  };
  
  config.sections.forEach(section => {
    section.fields.forEach(field => {
      if (field.visible && !field.disabled) {
        const fieldSchema: any = {
          type: getJsonSchemaType(field.type),
          title: field.label,
          description: field.description
        };
        
        // Add field-specific properties
        if (field.placeholder) {
          fieldSchema.placeholder = field.placeholder;
        }
        
        if (field.defaultValue !== undefined) {
          fieldSchema.default = field.defaultValue;
        }
        
        if (field.type === 'number') {
          if (field.min !== undefined) fieldSchema.minimum = field.min;
          if (field.max !== undefined) fieldSchema.maximum = field.max;
          if (field.step !== undefined) fieldSchema.multipleOf = field.step;
        }
        
        if (field.type === 'select' || field.type === 'radio') {
          fieldSchema.enum = field.options?.map(opt => opt.value) || [];
          fieldSchema.enumNames = field.options?.map(opt => opt.label) || [];
        }
        
        if (field.type === 'multiselect') {
          fieldSchema.items = {
            type: 'string',
            enum: field.options?.map(opt => opt.value) || []
          };
          fieldSchema.uniqueItems = true;
        }
        
        if (field.type === 'textarea') {
          fieldSchema.maxLength = field.rows ? field.rows * 50 : 200;
        }
        
        schema.properties[field.name] = fieldSchema;
        
        if (field.required) {
          schema.required.push(field.name);
        }
      }
    });
  });
  
  return schema;
};

const getJsonSchemaType = (fieldType: string): string => {
  switch (fieldType) {
    case 'text':
    case 'textarea':
    case 'email':
    case 'password':
    case 'select':
    case 'radio':
    case 'date':
    case 'datetime':
    case 'time':
    case 'file':
    case 'hidden':
    case 'section':
    case 'divider':
      return 'string';
    case 'number':
      return 'number';
    case 'checkbox':
      return 'boolean';
    case 'multiselect':
      return 'array';
    default:
      return 'string';
  }
};


