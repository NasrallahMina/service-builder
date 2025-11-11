import React, { useState, useEffect } from 'react';
import { FormConfig, FormData, FormField, FormSection } from '../../types/form';
import FieldRenderer from '../fields/FieldRenderer';
import { validateForm, validateField, getFieldValue } from '../../utils/validation';
import { processBusinessRules } from '../../utils/businessRules';
import { Save, Send, RotateCcw } from 'lucide-react';

interface FormRendererProps {
  config: FormConfig;
  onSubmit?: (data: FormData) => void;
  onSave?: (data: FormData) => void;
  initialData?: FormData;
  readOnly?: boolean;
}

const FormRenderer: React.FC<FormRendererProps> = ({
  config,
  onSubmit,
  onSave,
  initialData = {},
  readOnly = false
}) => {
  const [data, setData] = useState<FormData>(initialData);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sectionVisibility, setSectionVisibility] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  // Process business rules whenever data changes
  useEffect(() => {
    const allFields = config.sections.flatMap(section => section.fields);
    const context = { data, fields: allFields };
    
    // Initialize section visibility based on default visibility
    const initialVisibility: { [key: string]: boolean } = {};
    config.sections.forEach(section => {
      initialVisibility[section.id] = section.visible;
    });
    
    // Process section-level business rules
    config.sections.forEach(section => {
      if (section.businessRules && section.businessRules.length > 0) {
        section.businessRules.forEach(rule => {
          rule.actions.forEach(action => {
            if (action.target === section.id) {
              // Evaluate the rule condition
              const field = allFields.find(f => f.name === rule.condition.field);
              if (field) {
                const fieldValue = data[rule.condition.field];
                let conditionMet = false;
                
                switch (rule.condition.operator) {
                  case 'equals':
                    conditionMet = fieldValue === rule.condition.value;
                    break;
                  case 'notEquals':
                    conditionMet = fieldValue !== rule.condition.value;
                    break;
                  case 'contains':
                    conditionMet = typeof fieldValue === 'string' && fieldValue.includes(rule.condition.value);
                    break;
                  case 'greaterThan':
                    conditionMet = typeof fieldValue === 'number' && fieldValue > rule.condition.value;
                    break;
                  case 'lessThan':
                    conditionMet = typeof fieldValue === 'number' && fieldValue < rule.condition.value;
                    break;
                  case 'isEmpty':
                    conditionMet = fieldValue === null || fieldValue === undefined || fieldValue === '' || 
                                   (Array.isArray(fieldValue) && fieldValue.length === 0);
                    break;
                  case 'isNotEmpty':
                    conditionMet = fieldValue !== null && fieldValue !== undefined && fieldValue !== '' && 
                                   !(Array.isArray(fieldValue) && fieldValue.length === 0);
                    break;
                }
                
                if (conditionMet) {
                  if (action.type === 'show') {
                    initialVisibility[section.id] = true;
                  } else if (action.type === 'hide') {
                    initialVisibility[section.id] = false;
                  }
                }
              }
            }
          });
        });
      }
    });
    
    setSectionVisibility(initialVisibility);
  }, [data, config]);

  const handleFieldChange = (name: string, value: any) => {
    setData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFieldBlur = (name: string) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate field on blur
    const field = config.sections.flatMap(section => section.fields).find(f => f.name === name);
    if (field) {
      const fieldValue = data[name];
      const error = validateField(field, fieldValue);
      if (error) {
        setErrors(prev => ({ ...prev, [name]: error }));
      } else {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (readOnly) return;
    
    setIsSubmitting(true);
    
    // Validate all fields
    const allFields = config.sections.flatMap(section => section.fields);
    const validation = validateForm(allFields, data);
    const touchedMap = allFields.reduce<{ [key: string]: boolean }>((acc, field) => {
      acc[field.name] = true;
      return acc;
    }, {});
    
    setErrors(validation.errors);
    setTouched(touchedMap);
    
    if (validation.isValid) {
      try {
        await onSubmit?.(data);
      } catch (error) {
        console.error('Form submission error:', error);
      }
    }
    
    setIsSubmitting(false);
  };

  const handleSave = async () => {
    if (readOnly) return;
    
    try {
      await onSave?.(data);
    } catch (error) {
      console.error('Form save error:', error);
    }
  };

  const handleReset = () => {
    setData(initialData);
    setErrors({});
    setTouched({});
  };

  const renderField = (field: FormField) => {
    if (!field.visible) return null;
    
    const value = getFieldValue(field, data);
    const error = errors[field.name];
    const fieldTouched = touched[field.name];
    
    return (
      <FieldRenderer
        key={field.id}
        field={field}
        value={value}
        onChange={handleFieldChange}
        onBlur={handleFieldBlur}
        error={error}
        touched={fieldTouched}
        disabled={readOnly || field.disabled}
      />
    );
  };

  return (
    <div className="form-renderer">
      <div className="form-header">
        <h1>{config.name}</h1>
        {config.description && (
          <p className="form-description">{config.description}</p>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="form-content">
        {config.sections.map((section) => {
          // Check if section should be visible
          const isVisible = sectionVisibility[section.id] !== false;
          
          if (!isVisible) return null;
          
          const layouts = section.layouts || [];
          const generalFields = section.fields
            .filter((field) => !field.grid)
            .sort((a, b) => a.order - b.order);

          return (
            <div key={section.id} className="form-section">
              {section.title && (
                <div className="section-header">
                  <h2>{section.title}</h2>
                  {section.description && (
                    <p className="section-description">{section.description}</p>
                  )}
                </div>
              )}
              
              {layouts.map((layout) => (
                <div key={layout.id} className="form-grid">
                  {layout.title && (
                    <div className="form-grid-title">{layout.title}</div>
                  )}
                  <div
                    className={`form-grid-columns gap-${layout.gap || 'md'}`}
                    style={{
                      gridTemplateColumns: layout.columns
                        .map((column) => `${column.width}fr`)
                        .join(' ')
                    }}
                  >
                    {layout.columns.map((column) => {
                      const columnFields = section.fields
                        .filter(
                          (field) =>
                            field.grid?.layoutId === layout.id &&
                            field.grid?.columnId === column.id
                        )
                        .sort(
                          (a, b) =>
                            (a.grid?.order ?? 0) - (b.grid?.order ?? 0)
                        );

                      return (
                        <div
                          key={column.id}
                          className="form-grid-column"
                        >
                          {column.title && (
                            <div className="form-grid-column-title">
                              {column.title}
                            </div>
                          )}
                          {columnFields.map(renderField)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {(generalFields.length > 0 || layouts.length === 0) && (
                <div className="section-fields">
                  {generalFields.map(renderField)}
                </div>
              )}
            </div>
          );
        })}
        
        {!readOnly && (
          <div className="form-actions">
            {config.settings.allowSave && (
              <button
                type="button"
                onClick={handleSave}
                className="btn btn-secondary"
                disabled={isSubmitting}
              >
                <Save size={16} />
                Save
              </button>
            )}
            
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-outline"
              disabled={isSubmitting}
            >
              <RotateCcw size={16} />
              {config.settings.resetText || 'Reset'}
            </button>
            
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              <Send size={16} />
              {isSubmitting ? 'Submitting...' : (config.settings.submitText || 'Submit')}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default FormRenderer;


