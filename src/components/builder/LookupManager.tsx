import React, { useState } from 'react';
import { LookupConfig } from '../../types/form';
import { Plus, Trash2 } from 'lucide-react';

interface LookupManagerProps {
  lookup?: LookupConfig;
  onLookupChange: (lookup: LookupConfig | undefined) => void;
}

const LookupManager: React.FC<LookupManagerProps> = ({
  lookup,
  onLookupChange
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleTypeChange = (type: LookupConfig['type']) => {
    const newLookup: LookupConfig = {
      type,
      source: '',
      valueField: '',
      labelField: '',
      ...lookup
    };
    onLookupChange(newLookup);
  };

  const handleFieldChange = (field: keyof LookupConfig, value: string) => {
    if (!lookup) return;
    
    const updatedLookup = {
      ...lookup,
      [field]: value
    };
    onLookupChange(updatedLookup);
  };

  const removeLookup = () => {
    onLookupChange(undefined);
    setIsOpen(false);
  };

  if (!lookup && !isOpen) {
    return (
      <div className="lookup-manager">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="btn btn-outline"
        >
          <Plus size={14} />
          Add Lookup
        </button>
      </div>
    );
  }

  return (
    <div className="lookup-manager">
      <div className="lookup-header">
        <h4>Lookup Configuration</h4>
        <button
          type="button"
          onClick={removeLookup}
          className="btn-remove"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="lookup-content">
        <div className="property-item">
          <label>Lookup Type</label>
          <select
            value={lookup?.type || 'static'}
            onChange={(e) => handleTypeChange(e.target.value as LookupConfig['type'])}
          >
            <option value="static">Static Options</option>
            <option value="api">API Endpoint</option>
            <option value="database">Database Query</option>
          </select>
        </div>

        {lookup?.type === 'static' && (
          <div className="property-item">
            <label>Static Options (JSON)</label>
            <textarea
              value={lookup.source || ''}
              onChange={(e) => handleFieldChange('source', e.target.value)}
              placeholder='[{"value": "1", "label": "Option 1"}, {"value": "2", "label": "Option 2"}]'
              rows={4}
            />
            <small>Enter JSON array of objects with value and label properties</small>
          </div>
        )}

        {lookup?.type === 'api' && (
          <>
            <div className="property-item">
              <label>API Endpoint</label>
              <input
                type="url"
                value={lookup.source || ''}
                onChange={(e) => handleFieldChange('source', e.target.value)}
                placeholder="https://api.example.com/options"
              />
            </div>
            <div className="property-item">
              <label>Filter Field (Optional)</label>
              <input
                type="text"
                value={lookup.filterField || ''}
                onChange={(e) => handleFieldChange('filterField', e.target.value)}
                placeholder="category"
              />
            </div>
            <div className="property-item">
              <label>Filter Value (Optional)</label>
              <input
                type="text"
                value={lookup.filterValue || ''}
                onChange={(e) => handleFieldChange('filterValue', e.target.value)}
                placeholder="active"
              />
            </div>
          </>
        )}

        {lookup?.type === 'database' && (
          <>
            <div className="property-item">
              <label>Database Query</label>
              <textarea
                value={lookup.source || ''}
                onChange={(e) => handleFieldChange('source', e.target.value)}
                placeholder="SELECT id, name FROM users WHERE active = 1"
                rows={3}
              />
            </div>
            <div className="property-item">
              <label>Filter Field (Optional)</label>
              <input
                type="text"
                value={lookup.filterField || ''}
                onChange={(e) => handleFieldChange('filterField', e.target.value)}
                placeholder="department_id"
              />
            </div>
            <div className="property-item">
              <label>Filter Value (Optional)</label>
              <input
                type="text"
                value={lookup.filterValue || ''}
                onChange={(e) => handleFieldChange('filterValue', e.target.value)}
                placeholder="1"
              />
            </div>
          </>
        )}

        <div className="property-item">
          <label>Value Field</label>
          <input
            type="text"
            value={lookup?.valueField || ''}
            onChange={(e) => handleFieldChange('valueField', e.target.value)}
            placeholder="id"
          />
          <small>Field name that contains the option value</small>
        </div>

        <div className="property-item">
          <label>Label Field</label>
          <input
            type="text"
            value={lookup?.labelField || ''}
            onChange={(e) => handleFieldChange('labelField', e.target.value)}
            placeholder="name"
          />
          <small>Field name that contains the option label</small>
        </div>
      </div>
    </div>
  );
};

export default LookupManager;

