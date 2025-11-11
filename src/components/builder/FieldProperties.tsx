import React, { useState, useEffect } from 'react';
import { FormField, ValidationRule, ValidationType, LookupConfig } from '../../types/form';
import {
  Plus,
  Trash2,
  Settings,
  SlidersHorizontal,
  ListChecks,
  Type as TypeIcon,
  Calendar,
  FileText,
  ShieldCheck,
  Sparkles,
  Database
} from 'lucide-react';
import LookupManager from './LookupManager';

interface FieldPropertiesProps {
  field: FormField | null;
  onFieldUpdate: (fieldId: string, updates: Partial<FormField>) => void;
}

const FieldProperties: React.FC<FieldPropertiesProps> = ({
  field,
  onFieldUpdate
}) => {
  const [localField, setLocalField] = useState<FormField | null>(null);

  useEffect(() => {
    setLocalField(field);
  }, [field]);

  if (!localField) {
    return (
      <div className="field-properties">
        <div className="properties-header">
          <div>
            <span className="properties-eyebrow">Inspector</span>
            <h3>Field Properties</h3>
          </div>
        </div>
        <div className="properties-body">
          <div className="empty-properties-card">
            <Sparkles size={28} />
            <h4>Select a field to get started</h4>
            <p>Choose any form element on the canvas to reveal its configuration options.</p>
          </div>
        </div>
      </div>
    );
  }

  const handleUpdate = (updates: Partial<FormField>) => {
    const updatedField = { ...localField, ...updates };
    setLocalField(updatedField);
    onFieldUpdate(localField.id, updates);
  };

  const addValidation = () => {
    const newValidation: ValidationRule = {
      type: 'required',
      message: 'This field is required'
    };
    handleUpdate({
      validations: [...localField.validations, newValidation]
    });
  };

  const updateValidation = (index: number, updates: Partial<ValidationRule>) => {
    const updatedValidations = [...localField.validations];
    updatedValidations[index] = { ...updatedValidations[index], ...updates };
    handleUpdate({ validations: updatedValidations });
  };

  const removeValidation = (index: number) => {
    const updatedValidations = localField.validations.filter((_, i) => i !== index);
    handleUpdate({ validations: updatedValidations });
  };

  const getValidationValueLabel = (type: ValidationType) => {
    switch (type) {
      case 'minLength':
        return 'Minimum Length';
      case 'maxLength':
        return 'Maximum Length';
      case 'min':
        return 'Minimum Value';
      case 'max':
        return 'Maximum Value';
      case 'pattern':
        return 'Pattern (Regex)';
      case 'custom':
        return 'Custom Parameter';
      default:
        return 'Value';
    }
  };

  const requiresValidationValue = (type: ValidationType) => {
    return !['required', 'email', 'url'].includes(type);
  };

  const addOption = () => {
    const newOption = { value: `option${Date.now()}`, label: 'New Option' };
    handleUpdate({
      options: [...(localField.options || []), newOption]
    });
  };

  const updateOption = (index: number, updates: Partial<{ value: string; label: string }>) => {
    const updatedOptions = [...(localField.options || [])];
    updatedOptions[index] = { ...updatedOptions[index], ...updates };
    handleUpdate({ options: updatedOptions });
  };

  const removeOption = (index: number) => {
    const updatedOptions = (localField.options || []).filter((_, i) => i !== index);
    handleUpdate({ options: updatedOptions });
  };

  const optionCapable =
    localField.type === 'select' ||
    localField.type === 'radio' ||
    localField.type === 'multiselect';

  const optionSource =
    localField.optionsSource || (localField.lookup ? 'lookup' : 'static');

  const handleOptionSourceChange = (mode: 'static' | 'lookup') => {
    if (mode === optionSource) return;

    if (mode === 'static') {
      const updates: Partial<FormField> = {
        optionsSource: 'static',
        lookup: undefined
      };

      if (!localField.options) {
        updates.options = [];
      }

      handleUpdate(updates);
    } else {
      const defaultLookup: LookupConfig =
        localField.lookup || {
          type: 'api',
          source: '',
          valueField: '',
          labelField: ''
        };

      handleUpdate({
        optionsSource: 'lookup',
        lookup: defaultLookup
      });
    }
  };

  return (
    <div className="field-properties">
      <div className="properties-header">
        <div>
          <span className="properties-eyebrow">Inspector</span>
          <h3>Field Properties</h3>
        </div>
        <div className="field-type-badge">{localField.type}</div>
      </div>

      <div className="properties-body">
        <div className="field-meta-card">
          <div className="field-meta-header">
            <span className="field-meta-icon">
              <TypeIcon size={18} />
            </span>
            <div>
              <h4>{localField.label || 'Untitled field'}</h4>
              <p>{localField.name || localField.id}</p>
            </div>
          </div>
          <div className="field-meta-tags">
            <span className="meta-pill info">Field ID: {localField.id}</span>
            <span className={`meta-pill ${localField.required ? 'positive' : 'neutral'}`}>
              {localField.required ? 'Required' : 'Optional'}
            </span>
            {localField.disabled && <span className="meta-pill danger">Disabled</span>}
            {localField.visible === false && <span className="meta-pill muted">Hidden</span>}
          </div>
        </div>

        <div className="properties-content">
          <div className="property-group">
            <div className="property-group-header">
              <span className="property-group-icon">
                <Settings size={16} />
              </span>
              <div>
                <h4>Basic Settings</h4>
                <p>Control how this field appears to end users.</p>
              </div>
            </div>
            <div className="property-group-content">
              <div className="property-item">
                <label>Field Name</label>
                <input
                  type="text"
                  value={localField.name}
                  onChange={(e) => handleUpdate({ name: e.target.value })}
                  placeholder="field_name"
                />
              </div>

              <div className="property-item">
                <label>Label</label>
                <input
                  type="text"
                  value={localField.label}
                  onChange={(e) => handleUpdate({ label: e.target.value })}
                  placeholder="Field Label"
                />
              </div>

              <div className="property-item">
                <label>Placeholder</label>
                <input
                  type="text"
                  value={localField.placeholder || ''}
                  onChange={(e) => handleUpdate({ placeholder: e.target.value })}
                  placeholder="Placeholder text"
                />
              </div>

              <div className="property-item">
                <label>Description</label>
                <textarea
                  value={localField.description || ''}
                  onChange={(e) => handleUpdate({ description: e.target.value })}
                  placeholder="Field description"
                  rows={3}
                />
              </div>

              <div className="property-item">
                <label>Default Value</label>
                <input
                  type="text"
                  value={localField.defaultValue || ''}
                  onChange={(e) => handleUpdate({ defaultValue: e.target.value })}
                  placeholder="Default value"
                />
              </div>
            </div>
          </div>

          <div className="property-group">
            <div className="property-group-header">
              <span className="property-group-icon">
                <SlidersHorizontal size={16} />
              </span>
              <div>
                <h4>Field Options</h4>
                <p>Adjust visibility, layout, and behavior.</p>
              </div>
            </div>
            <div className="property-group-content">
              <div className="toggle-grid">
                <label className={`toggle-pill ${localField.required ? 'active positive' : ''}`}>
                  <input
                    type="checkbox"
                    checked={localField.required}
                    onChange={(e) => handleUpdate({ required: e.target.checked })}
                  />
                  <span>Required</span>
                </label>

                <label className={`toggle-pill ${localField.disabled ? 'active danger' : ''}`}>
                  <input
                    type="checkbox"
                    checked={localField.disabled}
                    onChange={(e) => handleUpdate({ disabled: e.target.checked })}
                  />
                  <span>Disabled</span>
                </label>

                <label className={`toggle-pill ${localField.visible !== false ? 'active neutral' : ''}`}>
                  <input
                    type="checkbox"
                    checked={localField.visible !== false}
                    onChange={(e) => handleUpdate({ visible: e.target.checked })}
                  />
                  <span>Visible</span>
                </label>
              </div>

              <div className="property-item">
                <label>Width</label>
                <select
                  value={localField.width || 'full'}
                  onChange={(e) => handleUpdate({ width: e.target.value as any })}
                >
                  <option value="full">Full Width</option>
                  <option value="half">Half Width</option>
                  <option value="third">Third Width</option>
                  <option value="quarter">Quarter Width</option>
                </select>
              </div>
            </div>
          </div>

          {optionCapable && (
            <div className="property-group">
              <div className="property-group-header">
                <span className="property-group-icon">
                  {optionSource === 'lookup' ? <Database size={16} /> : <ListChecks size={16} />}
                </span>
                <div>
                  <h4>Choice Source</h4>
                  <p>Use static values or populate choices from an API.</p>
                </div>
              </div>
              <div className="property-group-content">
                <div className="option-source-toggle">
                  <button
                    type="button"
                    className={`option-source-btn ${optionSource === 'static' ? 'active' : ''}`}
                    onClick={() => handleOptionSourceChange('static')}
                  >
                    Static Values
                  </button>
                  <button
                    type="button"
                    className={`option-source-btn ${optionSource === 'lookup' ? 'active' : ''}`}
                    onClick={() => handleOptionSourceChange('lookup')}
                  >
                    API Lookup
                  </button>
                </div>

                {optionSource === 'static' ? (
                  <>
                    <div className="option-list">
                      {(localField.options || []).map((option, index) => (
                        <div key={index} className="option-item">
                          <input
                            type="text"
                            value={option.value}
                            onChange={(e) => updateOption(index, { value: e.target.value })}
                            placeholder="Value"
                          />
                          <input
                            type="text"
                            value={option.label}
                            onChange={(e) => updateOption(index, { label: e.target.value })}
                            placeholder="Label"
                          />
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="btn-remove"
                            aria-label="Remove option"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button type="button" onClick={addOption} className="btn-add">
                      <Plus size={14} />
                      Add Option
                    </button>
                  </>
                ) : (
                  <LookupManager
                    lookup={localField.lookup}
                    onLookupChange={(lookup) =>
                      handleUpdate({
                        lookup,
                        optionsSource: 'lookup'
                      })
                    }
                  />
                )}
              </div>
            </div>
          )}

          {(localField.type === 'number' || localField.type === 'date') && (
            <div className="property-group">
              <div className="property-group-header">
                <span className="property-group-icon">
                  <Calendar size={16} />
                </span>
                <div>
                  <h4>{localField.type === 'number' ? 'Number Constraints' : 'Date Constraints'}</h4>
                  <p>Keep responses within the allowed range.</p>
                </div>
              </div>
              <div className="property-group-content">
                <div className="property-grid">
                  <div className="property-item">
                    <label>Minimum</label>
                    <input
                      type="number"
                      value={localField.min ?? ''}
                      onChange={(e) =>
                        handleUpdate({ min: e.target.value === '' ? undefined : parseFloat(e.target.value) })
                      }
                      placeholder="Min value"
                    />
                  </div>

                  <div className="property-item">
                    <label>Maximum</label>
                    <input
                      type="number"
                      value={localField.max ?? ''}
                      onChange={(e) =>
                        handleUpdate({ max: e.target.value === '' ? undefined : parseFloat(e.target.value) })
                      }
                      placeholder="Max value"
                    />
                  </div>
                </div>

                {localField.type === 'number' && (
                  <div className="property-item">
                    <label>Step</label>
                    <input
                      type="number"
                      value={localField.step ?? ''}
                      onChange={(e) =>
                        handleUpdate({ step: e.target.value === '' ? undefined : parseFloat(e.target.value) })
                      }
                      placeholder="Step value"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {localField.type === 'textarea' && (
            <div className="property-group">
              <div className="property-group-header">
                <span className="property-group-icon">
                  <FileText size={16} />
                </span>
                <div>
                  <h4>Textarea Settings</h4>
                  <p>Adjust the default height for multiline responses.</p>
                </div>
              </div>
              <div className="property-group-content">
                <div className="property-item">
                  <label>Rows</label>
                  <input
                    type="number"
                    value={localField.rows || 4}
                    onChange={(e) => handleUpdate({ rows: parseInt(e.target.value, 10) || 4 })}
                    min={1}
                    max={20}
                  />
                </div>
              </div>
            </div>
          )}

          {localField.type === 'file' && (
            <div className="property-group">
              <div className="property-group-header">
                <span className="property-group-icon">
                  <FileText size={16} />
                </span>
                <div>
                  <h4>File Upload Settings</h4>
                  <p>Define which files can be submitted.</p>
                </div>
              </div>
              <div className="property-group-content">
                <div className="property-item">
                  <label>Accepted Types</label>
                  <input
                    type="text"
                    value={localField.accept || ''}
                    onChange={(e) => handleUpdate({ accept: e.target.value })}
                    placeholder=".pdf,.doc,.docx"
                  />
                </div>
                <div className="toggle-grid">
                  <label className={`toggle-pill ${localField.multiple ? 'active positive' : ''}`}>
                    <input
                      type="checkbox"
                      checked={Boolean(localField.multiple)}
                      onChange={(e) => handleUpdate({ multiple: e.target.checked })}
                    />
                    <span>Allow multiple files</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          <div className="property-group">
            <div className="property-group-header">
              <span className="property-group-icon">
                <ShieldCheck size={16} />
              </span>
              <div>
                <h4>Validation Rules</h4>
                <p>Ensure responses meet your data quality requirements.</p>
              </div>
            </div>
            <div className="property-group-content">
              {localField.validations.length > 0 ? (
                <div className="validation-list">
                  {localField.validations.map((validation, index) => (
                    <div key={index} className="validation-item">
                      <div className="validation-field">
                        <label>Rule Type</label>
                        <select
                          value={validation.type}
                          onChange={(e) => updateValidation(index, { type: e.target.value as ValidationType })}
                        >
                          <option value="required">Required</option>
                          <option value="minLength">Min Length</option>
                          <option value="maxLength">Max Length</option>
                          <option value="min">Min Value</option>
                          <option value="max">Max Value</option>
                          <option value="pattern">Pattern</option>
                          <option value="email">Email</option>
                          <option value="url">URL</option>
                          <option value="custom">Custom</option>
                        </select>
                      </div>

                      {requiresValidationValue(validation.type) && (
                        <div className="validation-field">
                          <label>{getValidationValueLabel(validation.type)}</label>
                          <input
                            type="text"
                            value={validation.value || ''}
                            onChange={(e) => updateValidation(index, { value: e.target.value })}
                            placeholder="Enter value"
                          />
                        </div>
                      )}

                      <div className="validation-field validation-message">
                        <label>Error Message</label>
                        <input
                          type="text"
                          value={validation.message}
                          onChange={(e) => updateValidation(index, { message: e.target.value })}
                          placeholder="Shown when the rule fails"
                        />
                      </div>

                      <div className="validation-actions">
                        <button
                          type="button"
                          onClick={() => removeValidation(index)}
                          className="btn-remove validation-remove"
                          aria-label="Remove validation"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-hint">No validation rules yet. Add one to enforce quality or compliance.</p>
              )}
              <button type="button" onClick={addValidation} className="btn-add">
                <Plus size={14} />
                Add Validation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FieldProperties;


