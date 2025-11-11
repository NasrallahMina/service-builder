import { BusinessRule, FormField, FormData } from '../types/form';

export interface BusinessRuleContext {
  data: FormData;
  fields: FormField[];
}

export const evaluateBusinessRule = (rule: BusinessRule, context: BusinessRuleContext): boolean => {
  const { data, fields } = context;
  const field = fields.find(f => f.name === rule.condition.field);
  
  if (!field) return false;
  
  const value = data[rule.condition.field];
  
  switch (rule.condition.operator) {
    case 'equals':
      return value === rule.condition.value;
    case 'notEquals':
      return value !== rule.condition.value;
    case 'contains':
      return typeof value === 'string' && value.includes(rule.condition.value);
    case 'greaterThan':
      return typeof value === 'number' && value > rule.condition.value;
    case 'lessThan':
      return typeof value === 'number' && value < rule.condition.value;
    case 'isEmpty':
      return value === null || value === undefined || value === '' || 
             (Array.isArray(value) && value.length === 0);
    case 'isNotEmpty':
      return value !== null && value !== undefined && value !== '' && 
             !(Array.isArray(value) && value.length === 0);
    default:
      return false;
  }
};

export const applyBusinessRuleActions = (
  rule: BusinessRule, 
  context: BusinessRuleContext,
  fieldUpdates: { [key: string]: Partial<FormField> }
): { [key: string]: Partial<FormField> } => {
  const { data } = context;
  const updates = { ...fieldUpdates };
  
  rule.actions.forEach(action => {
    const targetField = context.fields.find(f => f.name === action.target);
    if (!targetField) return;
    
    if (!updates[action.target]) {
      updates[action.target] = {};
    }
    
    switch (action.type) {
      case 'show':
        updates[action.target].visible = true;
        break;
      case 'hide':
        updates[action.target].visible = false;
        break;
      case 'enable':
        updates[action.target].disabled = false;
        break;
      case 'disable':
        updates[action.target].disabled = true;
        break;
      case 'setValue':
        data[action.target] = action.value;
        break;
      case 'setRequired':
        updates[action.target].required = action.value;
        break;
    }
  });
  
  return updates;
};

export const processBusinessRules = (
  rules: BusinessRule[],
  context: BusinessRuleContext
): { [key: string]: Partial<FormField> } => {
  let fieldUpdates: { [key: string]: Partial<FormField> } = {};
  
  rules.forEach(rule => {
    if (evaluateBusinessRule(rule, context)) {
      fieldUpdates = applyBusinessRuleActions(rule, context, fieldUpdates);
    }
  });
  
  return fieldUpdates;
};

export const createBusinessRule = (
  name: string,
  condition: BusinessRule['condition'],
  actions: BusinessRule['actions']
): BusinessRule => {
  return {
    id: `rule-${Date.now()}`,
    name,
    condition,
    actions
  };
};

export const validateBusinessRule = (
  rule: BusinessRule, 
  fields: FormField[], 
  sections?: { id: string; title: string }[]
): string[] => {
  const errors: string[] = [];
  
  if (!rule.name.trim()) {
    errors.push('Rule name is required');
  }
  
  if (!rule.condition.field) {
    errors.push('Condition field is required');
  } else {
    const field = fields.find(f => f.name === rule.condition.field);
    if (!field) {
      errors.push(`Field '${rule.condition.field}' not found`);
    }
  }
  
  if (!rule.condition.operator) {
    errors.push('Condition operator is required');
  }
  
  if (rule.actions.length === 0) {
    errors.push('At least one action is required');
  }
  
  rule.actions.forEach((action, index) => {
    if (!action.type) {
      errors.push(`Action ${index + 1}: Type is required`);
    }
    
    if (!action.target) {
      errors.push(`Action ${index + 1}: Target is required`);
    } else {
      // Check if target is a field
      const field = fields.find(f => f.name === action.target);
      // Check if target is a section
      const section = sections?.find(s => s.id === action.target);
      
      if (!field && !section) {
        errors.push(`Action ${index + 1}: Target '${action.target}' not found in fields or sections`);
      }
      
      // Validate action type for sections
      if (section && !['show', 'hide'].includes(action.type)) {
        errors.push(`Action ${index + 1}: Only 'show' and 'hide' actions are supported for sections`);
      }
    }
  });
  
  return errors;
};


