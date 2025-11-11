import React, { useState, useEffect } from 'react';
import { FormSection } from '../../types/form';
import { Settings, Eye, EyeOff } from 'lucide-react';

interface SectionPropertiesProps {
  section: FormSection | null;
  onSectionUpdate: (sectionId: string, updates: Partial<FormSection>) => void;
}

const SectionProperties: React.FC<SectionPropertiesProps> = ({
  section,
  onSectionUpdate
}) => {
  const [localSection, setLocalSection] = useState<FormSection | null>(null);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  if (!localSection) {
    return (
      <div className="section-properties">
        <div className="properties-header">
          <h3>Section Properties</h3>
        </div>
        <div className="properties-content">
          <p className="no-selection">Select a section to edit its properties</p>
        </div>
      </div>
    );
  }

  const handleUpdate = (updates: Partial<FormSection>) => {
    const updatedSection = { ...localSection, ...updates };
    setLocalSection(updatedSection);
    onSectionUpdate(localSection.id, updates);
  };

  return (
    <div className="section-properties">
      <div className="properties-header">
        <h3>Section Properties</h3>
        <div className="section-type-badge">
          <Settings size={14} />
          Section
        </div>
      </div>
      
      <div className="properties-content">
        <div className="property-group">
          <h4>Basic Settings</h4>
          
          <div className="property-item">
            <label>Section Title</label>
            <input
              type="text"
              value={localSection.title}
              onChange={(e) => handleUpdate({ title: e.target.value })}
              placeholder="Section title"
            />
          </div>
          
          <div className="property-item">
            <label>Description</label>
            <textarea
              value={localSection.description || ''}
              onChange={(e) => handleUpdate({ description: e.target.value })}
              placeholder="Section description (optional)"
              rows={3}
            />
          </div>
          
          <div className="property-item">
            <label>Order</label>
            <input
              type="number"
              value={localSection.order}
              onChange={(e) => handleUpdate({ order: parseInt(e.target.value) || 0 })}
              min="0"
              placeholder="Display order"
            />
          </div>
        </div>

        <div className="property-group">
          <h4>Visibility Settings</h4>
          
          <div className="property-item">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={localSection.visible}
                onChange={(e) => handleUpdate({ visible: e.target.checked })}
              />
              <div className="checkbox-content">
                <div className="checkbox-icon">
                  {localSection.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                </div>
                <div className="checkbox-text">
                  <span>Visible by default</span>
                  <small>
                    {localSection.visible 
                      ? 'Section will be shown initially' 
                      : 'Section will be hidden initially'
                    }
                  </small>
                </div>
              </div>
            </label>
          </div>
          
          {localSection.businessRules.length > 0 && (
            <div className="visibility-info">
              <div className="info-box">
                <h5>Conditional Visibility</h5>
                <p>
                  This section has {localSection.businessRules.length} business rule(s) 
                  that can override the default visibility setting.
                </p>
                <ul>
                  {localSection.businessRules.map((rule, index) => (
                    <li key={rule.id}>
                      <strong>{rule.name}</strong>
                      <br />
                      <small>
                        When <code>{rule.condition.field}</code> {rule.condition.operator} <code>{rule.condition.value}</code>
                      </small>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="property-group">
          <h4>Section Statistics</h4>
          
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Fields</span>
              <span className="stat-value">{localSection.fields.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Business Rules</span>
              <span className="stat-value">{localSection.businessRules.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Required Fields</span>
              <span className="stat-value">
                {localSection.fields.filter(f => f.required).length}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Visible Fields</span>
              <span className="stat-value">
                {localSection.fields.filter(f => f.visible).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SectionProperties;
