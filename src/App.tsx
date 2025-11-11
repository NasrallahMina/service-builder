import React, { useEffect, useMemo, useState } from 'react';
import FormBuilder from './components/builder/FormBuilder';
import FormRenderer from './components/renderer/FormRenderer';
import { FormConfig } from './types/form';
import { downloadFormConfig, exportFormConfig } from './utils/export';
import { Download, Eye, Code, Save, History, Plus, Layers, Trash2 } from 'lucide-react';
import './App.css';

interface SavedForm {
  id: string;
  name: string;
  savedAt: string;
  config: FormConfig;
}

const STORAGE_KEY = 'formCreator:savedForms';

const cloneConfig = (config: FormConfig): FormConfig =>
  JSON.parse(JSON.stringify(config));

const createEmptyConfig = (): FormConfig => {
  const timestamp = Date.now();
  const baseId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `form-${timestamp}`;
  const sectionId = `section-${timestamp}`;
  const now = new Date().toISOString();

  return {
    id: baseId,
    name: '',
    description: '',
    version: '1.0.0',
    createdAt: now,
    updatedAt: now,
    sections: [
      {
        id: sectionId,
        title: 'Main Section',
        description: '',
        order: 0,
        fields: [],
        visible: true,
        businessRules: [],
        layouts: []
      }
    ],
    businessRules: [],
    settings: {
      submitText: 'Submit',
      resetText: 'Reset',
      showProgress: true,
      allowSave: true,
      theme: 'default'
    }
  };
};

function App() {
  const [config, setConfig] = useState<FormConfig>(createEmptyConfig);
  const [viewMode, setViewMode] = useState<'builder' | 'preview' | 'export'>('builder');
  const [exportData, setExportData] = useState<string>('');
  const [savedForms, setSavedForms] = useState<SavedForm[]>([]);
  const [currentFormId, setCurrentFormId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: SavedForm[] = JSON.parse(raw);
        setSavedForms(parsed);
      }
    } catch (error) {
      console.warn('Failed to load saved forms:', error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedForms));
  }, [savedForms]);

  const handleConfigChange = (newConfig: FormConfig) => {
    setConfig(newConfig);
  };

  const handleExport = () => {
    const jsonString = exportFormConfig(config);
    setExportData(jsonString);
    setViewMode('export');
  };

  const handleDownload = () => {
    downloadFormConfig(config);
  };

  const handlePreview = () => {
    setViewMode('preview');
  };

  const handleBackToBuilder = () => {
    setViewMode('builder');
  };

  const handleCreateNewForm = () => {
    setConfig(createEmptyConfig());
    setCurrentFormId(null);
    setViewMode('builder');
  };

  const handleSaveForm = () => {
    if (typeof window === 'undefined') return;
    const promptValue = window.prompt('Enter form name', config.name || '') ?? null;
    if (promptValue === null) {
      return;
    }

    const trimmedName = promptValue.trim() || 'Untitled Form';
    const timestamp = new Date().toISOString();
    const formToSave = cloneConfig({
      ...config,
      name: trimmedName,
      updatedAt: timestamp
    });
    const id = currentFormId ?? (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `form-${Date.now()}`);
    const savedAt = new Date().toISOString();

    setSavedForms(prev => {
      const existingIndex = prev.findIndex(item => item.id === id);
      const entry: SavedForm = {
        id,
        name: formToSave.name || 'Untitled Form',
        savedAt,
        config: formToSave
      };

      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = entry;
        return next;
      }

      return [entry, ...prev];
    });

    setConfig(prev => ({ ...prev, name: trimmedName, updatedAt: timestamp }));
    setCurrentFormId(id);
    setHistoryOpen(true);
  };

  const handleSaveFormCopy = () => {
    if (typeof window === 'undefined') return;
    const promptValue = window.prompt(
      'Enter a name for the copied form',
      config.name ? `${config.name} (Copy)` : ''
    ) ?? null;
    if (promptValue === null) {
      return;
    }

    const trimmedName = promptValue.trim() || 'Untitled Form';
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `form-${Date.now()}`;
    const savedAt = new Date().toISOString();
    const entry: SavedForm = {
      id,
      name: trimmedName,
      savedAt,
      config: cloneConfig({
        ...config,
        name: trimmedName,
        updatedAt: savedAt
      })
    };

    setSavedForms(prev => [entry, ...prev]);
    setConfig(prev => ({ ...prev, name: trimmedName, updatedAt: savedAt }));
    setCurrentFormId(id);
    setHistoryOpen(true);
  };

  const handleLoadForm = (id: string) => {
    const entry = savedForms.find(item => item.id === id);
    if (!entry) return;
    setConfig(cloneConfig(entry.config));
    setCurrentFormId(id);
    setViewMode('builder');
    setHistoryOpen(false);
  };

  const handleDeleteForm = (id: string) => {
    setSavedForms(prev => prev.filter(item => item.id !== id));
    if (currentFormId === id) {
      setCurrentFormId(null);
      setConfig(createEmptyConfig());
      setViewMode('builder');
    }
  };

  const activeFormName = useMemo(() => {
    return config.name?.trim() || 'Untitled Form';
  }, [config.name]);

  const handleNameInputChange = (value: string) => {
    setConfig(prev => ({
      ...prev,
      name: value,
      updatedAt: new Date().toISOString()
    }));
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>Dynamic Form Creator</h1>
          <p>Manage multiple dynamic forms with history and versioning</p>
        </div>

        <div className="header-actions">
          <div className="form-name-input-wrapper">
            <input
              className="form-name-input"
              value={config.name}
              onChange={(event) => handleNameInputChange(event.target.value)}
              placeholder="Form name"
            />
          </div>
          <button className="btn btn-outline" onClick={handleCreateNewForm}>
            <Plus size={16} />
            New Form
          </button>
          <button className="btn btn-secondary" onClick={handleSaveForm}>
            <Save size={16} />
            {currentFormId ? 'Save Changes' : 'Save Form'}
          </button>
          <button className="btn btn-outline" onClick={handleSaveFormCopy}>
            <Layers size={16} />
            Save Copy
          </button>
          <button
            className={`btn ${historyOpen ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setHistoryOpen(!historyOpen)}
          >
            <History size={16} />
            Form History
          </button>
        </div>
      </header>

      {historyOpen && (
        <aside className="history-panel">
          <div className="history-header">
            <h3>Saved Forms</h3>
            <span>{savedForms.length} total</span>
          </div>
          {savedForms.length === 0 ? (
            <div className="history-empty">
              <p>No saved forms yet.</p>
              <p>Use <strong>Save Form</strong> to add the active form here.</p>
            </div>
          ) : (
            <ul className="history-list">
              {savedForms.map(form => (
                <li key={form.id} className={`history-item ${form.id === currentFormId ? 'active' : ''}`}>
                  <div className="history-item-info">
                    <strong>{form.name}</strong>
                    <span>{new Date(form.savedAt).toLocaleString()}</span>
                  </div>
                  <div className="history-item-actions">
                    <button className="btn btn-outline" onClick={() => handleLoadForm(form.id)}>
                      Load
                    </button>
                    <button className="icon-btn danger" onClick={() => handleDeleteForm(form.id)} title="Delete form">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      )}

      <main className="app-main">
        {viewMode === 'builder' && (
          <FormBuilder
            key={config.id}
            initialConfig={config}
            onConfigChange={handleConfigChange}
            onPreview={handlePreview}
            onExport={handleExport}
          />
        )}
        
        {viewMode === 'preview' && (
          <div className="preview-container">
            <div className="preview-header">
              <h2>Form Preview</h2>
              <button className="btn btn-secondary" onClick={handleBackToBuilder}>
                Back to Builder
              </button>
            </div>
            <div className="preview-content">
              <FormRenderer
                config={config}
                onSubmit={(data) => {
                  console.log('Form submitted:', data);
                  alert('Form submitted successfully!');
                }}
                onSave={(data) => {
                  console.log('Form saved:', data);
                  alert('Form saved successfully!');
                }}
              />
            </div>
          </div>
        )}
        
        {viewMode === 'export' && (
          <div className="export-container">
            <div className="export-header">
              <h2>Export Form Configuration</h2>
              <div className="export-actions">
                <button className="btn btn-primary" onClick={handleDownload}>
                  <Download size={16} />
                  Download JSON
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => navigator.clipboard.writeText(exportData)}
                >
                  <Save size={16} />
                  Copy to Clipboard
                </button>
                <button className="btn btn-outline" onClick={handleBackToBuilder}>
                  Back to Builder
                </button>
              </div>
            </div>
            <div className="export-content">
              <pre className="json-preview">{exportData}</pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
