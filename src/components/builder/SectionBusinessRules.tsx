import React, { useState } from 'react';
import { BusinessRule, FormField, FormSection } from '../../types/form';
import { createBusinessRule, validateBusinessRule } from '../../utils/businessRules';
import { Plus, Trash2, Settings } from 'lucide-react';

interface SectionBusinessRulesProps {
  section: FormSection;
  allFields: FormField[];
  allSections: FormSection[];
  onSectionUpdate: (sectionId: string, updates: Partial<FormSection>) => void;
}

const SectionBusinessRules: React.FC<SectionBusinessRulesProps> = ({
  section,
  allFields,
  allSections,
  onSectionUpdate
}) => {
  const [showRuleEditor, setShowRuleEditor] = useState(false);
  const [editingRule, setEditingRule] = useState<BusinessRule | null>(null);
  const [ruleName, setRuleName] = useState('');
  const [conditionField, setConditionField] = useState('');
  const [conditionOperator, setConditionOperator] = useState<BusinessRule['condition']['operator']>('equals');
  const [conditionValue, setConditionValue] = useState('');
  const [actionType, setActionType] = useState<'show' | 'hide'>('show');

  const resetForm = () => {
    setRuleName('');
    setConditionField('');
    setConditionOperator('equals');
    setConditionValue('');
    setActionType('show');
    setEditingRule(null);
  };

  const handleAddRule = () => {
    setShowRuleEditor(true);
    resetForm();
  };

  const handleEditRule = (rule: BusinessRule) => {
    setEditingRule(rule);
    setRuleName(rule.name);
    setConditionField(rule.condition.field);
    setConditionOperator(rule.condition.operator);
    setConditionValue(rule.condition.value);
    setActionType(rule.actions[0]?.type as 'show' | 'hide' || 'show');
    setShowRuleEditor(true);
  };

  const handleSaveRule = () => {
    const rule = createBusinessRule(
      ruleName,
      {
        field: conditionField,
        operator: conditionOperator,
        value: conditionValue
      },
      [{
        type: actionType,
        target: section.id
      }]
    );

    const sectionInfo = allSections.map(s => ({ id: s.id, title: s.title }));
    const errors = validateBusinessRule(rule, allFields, sectionInfo);

    if (errors.length > 0) {
      alert('Rule validation failed:\n' + errors.join('\n'));
      return;
    }

    let updatedRules: BusinessRule[];
    
    if (editingRule) {
      // Update existing rule
      updatedRules = section.businessRules.map(r => 
        r.id === editingRule.id ? { ...rule, id: editingRule.id } : r
      );
    } else {
      // Add new rule
      updatedRules = [...section.businessRules, rule];
    }

    onSectionUpdate(section.id, { businessRules: updatedRules });
    setShowRuleEditor(false);
    resetForm();
  };

  const handleDeleteRule = (ruleId: string) => {
    const updatedRules = section.businessRules.filter(r => r.id !== ruleId);
    onSectionUpdate(section.id, { businessRules: updatedRules });
  };

  const handleCancel = () => {
    setShowRuleEditor(false);
    resetForm();
  };

  return (
    <div className="section-business-rules">
      <div className="rules-header">
        <h4>
          <Settings size={16} />
          Section Visibility Rules
        </h4>
        <button
          type="button"
          onClick={handleAddRule}
          className="btn-add"
          title="Add visibility rule"
        >
          <Plus size={14} />
          Add Rule
        </button>
      </div>

      {section.businessRules.length === 0 && !showRuleEditor && (
        <p className="no-rules">No visibility rules defined. Section will always be visible.</p>
      )}

      {section.businessRules.map((rule) => (
        <div key={rule.id} className="rule-item">
          <div className="rule-summary">
            <strong>{rule.name}</strong>
            <p>
              {rule.actions[0]?.type === 'show' ? 'Show' : 'Hide'} this section when{' '}
              <code>{rule.condition.field}</code> {rule.condition.operator}{' '}
              <code>{rule.condition.value}</code>
            </p>
          </div>
          <div className="rule-actions">
            <button
              type="button"
              onClick={() => handleEditRule(rule)}
              className="btn-edit"
              title="Edit rule"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => handleDeleteRule(rule.id)}
              className="btn-remove"
              title="Delete rule"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}

      {showRuleEditor && (
        <div className="rule-editor">
          <h5>{editingRule ? 'Edit Rule' : 'Add New Rule'}</h5>
          
          <div className="editor-field">
            <label>Rule Name</label>
            <input
              type="text"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              placeholder="Enter rule name"
            />
          </div>

          <div className="editor-field">
            <label>When Field</label>
            <select
              value={conditionField}
              onChange={(e) => setConditionField(e.target.value)}
            >
              <option value="">Select a field</option>
              {allFields.map((field) => (
                <option key={field.id} value={field.name}>
                  {field.label} ({field.name})
                </option>
              ))}
            </select>
          </div>

          <div className="editor-field">
            <label>Condition</label>
            <select
              value={conditionOperator}
              onChange={(e) => setConditionOperator(e.target.value as BusinessRule['condition']['operator'])}
            >
              <option value="equals">Equals</option>
              <option value="notEquals">Not Equals</option>
              <option value="contains">Contains</option>
              <option value="greaterThan">Greater Than</option>
              <option value="lessThan">Less Than</option>
              <option value="isEmpty">Is Empty</option>
              <option value="isNotEmpty">Is Not Empty</option>
            </select>
          </div>

          {!['isEmpty', 'isNotEmpty'].includes(conditionOperator) && (
            <div className="editor-field">
              <label>Value</label>
              <input
                type="text"
                value={conditionValue}
                onChange={(e) => setConditionValue(e.target.value)}
                placeholder="Enter comparison value"
              />
            </div>
          )}

          <div className="editor-field">
            <label>Action</label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value as 'show' | 'hide')}
            >
              <option value="show">Show Section</option>
              <option value="hide">Hide Section</option>
            </select>
          </div>

          <div className="editor-actions">
            <button
              type="button"
              onClick={handleCancel}
              className="btn-cancel"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveRule}
              className="btn-save"
              disabled={!ruleName || !conditionField}
            >
              {editingRule ? 'Update Rule' : 'Add Rule'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SectionBusinessRules;
