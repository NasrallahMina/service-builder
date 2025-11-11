import React, { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
  rectIntersection
} from '@dnd-kit/core';
import { FormField, FormConfig, FormSection, FieldType } from '../../types/form';
import FieldPalette from './FieldPalette';
import FormCanvas from './FormCanvas';
import FieldProperties from './FieldProperties';
import SectionProperties from './SectionProperties';
import { Plus } from 'lucide-react';

interface FormBuilderProps {
  initialConfig?: FormConfig;
  onConfigChange?: (config: FormConfig) => void;
  onPreview?: () => void;
  onExport?: () => void;
}

const FormBuilder: React.FC<FormBuilderProps> = ({
  initialConfig,
  onConfigChange,
  onPreview,
  onExport
}) => {
  const [config, setConfig] = useState<FormConfig>(
    initialConfig || {
      id: 'form-1',
      name: 'New Form',
      description: '',
      version: '1.0.0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sections: [
        {
          id: 'section-1',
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
    }
  );

  const [activeField, setActiveField] = useState<FormField | null>(null);
  const [activeSection, setActiveSection] = useState<FormSection | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'field' | 'section'>('field');

  // Sync with initialConfig when it changes
  useEffect(() => {
    if (initialConfig) {
      const normalisedConfig = {
        ...initialConfig,
        sections: initialConfig.sections.map(section => ({
          ...section,
          layouts: section.layouts || [],
          fields: section.fields.map(field => ({
            ...field,
            grid: field.grid,
            optionsSource: field.optionsSource || (field.lookup ? 'lookup' : 'static')
          }))
        }))
      };
      setConfig(normalisedConfig);
    }
  }, [initialConfig]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.type === 'field') {
      const label = active.data.current?.label || active.data.current.fieldType;
      setDraggedItem(label);
    } else if (active.data.current?.type === 'form-field') {
      const field = findFieldById(active.id as string);
      setActiveField(field);
      if (field) {
        setDraggedItem(field.label || field.type);
      }
    } else if (active.data.current?.type === 'grid-layout') {
      const label = active.data.current?.label || 'Grid layout';
      setDraggedItem(label);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Handle drag over logic if needed
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveField(null);
      setDraggedItem(null);
      return;
    }

    const dropMeta = over.data.current || {};
    let targetSectionId: string | undefined = dropMeta.sectionId;
    let targetLayoutId: string | undefined = dropMeta.layoutId;
    let targetColumnId: string | undefined = dropMeta.columnId;

    if ((!targetSectionId || !targetLayoutId || !targetColumnId) && over.data.current?.type === 'form-field') {
      const location = findFieldLocation(over.id as string);
      if (location) {
        targetSectionId = targetSectionId || location.sectionId;
        targetLayoutId = targetLayoutId || location.field.grid?.layoutId;
        targetColumnId = targetColumnId || location.field.grid?.columnId;
      }
    }

    if (!targetSectionId) {
      targetSectionId = config.sections[0]?.id;
    }

    if (active.data.current?.type === 'field') {
      // Adding new field from palette
      const fieldType = active.data.current.fieldType as FieldType;
      if (!targetSectionId) return;

      addFieldToSection(targetSectionId, fieldType, {
        layoutId: targetLayoutId,
        columnId: targetColumnId
      });
    } else if (active.data.current?.type === 'grid-layout') {
      const columns = active.data.current.columns as number[];
      if (!targetSectionId) return;
      addGridLayoutToSection(targetSectionId, columns);
    } else if (active.data.current?.type === 'form-field') {
      // Reordering existing fields
      const fieldId = active.id as string;
      if (!targetSectionId) return;

      moveField(fieldId, targetSectionId, {
        layoutId: targetLayoutId,
        columnId: targetColumnId
      });
    }
    
    setActiveField(null);
    setDraggedItem(null);
  };

  const addGridLayoutToSection = (sectionId: string, columns: number[]) => {
    const layoutId = `layout-${Date.now()}`;
    const newLayout = {
      id: layoutId,
      title: undefined,
      columns: columns.map((width, index) => ({
        id: `${layoutId}-col-${index + 1}`,
        width,
        title: undefined
      })),
      gap: 'md' as const
    };

    const updatedConfig = {
      ...config,
      sections: config.sections.map(section => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          layouts: [...(section.layouts || []), newLayout]
        };
      }),
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);
  };

  const findFieldById = (fieldId: string): FormField | null => {
    for (const section of config.sections) {
      const field = section.fields.find(f => f.id === fieldId);
      if (field) return field;
    }
    return null;
  };

  const findFieldLocation = (fieldId: string): { field: FormField; sectionId: string } | null => {
    for (const section of config.sections) {
      const field = section.fields.find(f => f.id === fieldId);
      if (field) {
        return { field, sectionId: section.id };
      }
    }
    return null;
  };

  const addSection = () => {
    const newSection = {
      id: `section-${Date.now()}`,
      title: 'New Section',
      description: '',
      order: config.sections.length,
      fields: [],
      visible: true,
      businessRules: [],
      layouts: []
    };

    const updatedConfig = {
      ...config,
      sections: [...config.sections, newSection],
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);
  };

  const previewForm = () => {
    if (onPreview) {
      onPreview();
    } else {
      alert('Preview functionality - switch to Preview tab in the header');
    }
  };

  const exportJSON = () => {
    if (onExport) {
      onExport();
    } else {
      alert('Export functionality - switch to Export tab in the header');
    }
  };

  const addFieldToSection = (
    sectionId: string,
    fieldType: FieldType,
    placement?: { layoutId?: string; columnId?: string }
  ) => {
    // Add default validation rules based on field type
    const getDefaultValidations = (type: FieldType) => {
      switch (type) {
        case 'email':
          return [{ type: 'email' as const, message: 'Please enter a valid email address' }];
        default:
          return [];
      }
    };

    const newField: FormField = {
      id: `field-${Date.now()}`,
      type: fieldType,
      name: `field_${Date.now()}`,
      label: `${fieldType.charAt(0).toUpperCase() + fieldType.slice(1)} Field`,
      placeholder: fieldType === 'email' ? 'Enter your email address' : `Enter ${fieldType}`,
      description: '',
      required: false,
      disabled: false,
      visible: true,
      order: 0,
      validations: getDefaultValidations(fieldType),
      businessRules: [],
      optionsSource: 'static',
      options: fieldType === 'select' || fieldType === 'radio' || fieldType === 'multiselect' 
        ? [{ value: 'option1', label: 'Option 1' }, { value: 'option2', label: 'Option 2' }]
        : undefined
    };

    const updatedConfig = {
      ...config,
      sections: config.sections.map(section => {
        if (section.id === sectionId) {
          const generalFields = section.fields.filter(f => !f.grid);
          const newOrder = Math.max(...generalFields.map(f => f.order), -1) + 1;
          const newGridOrder = placement?.layoutId && placement?.columnId
            ? Math.max(
                ...section.fields
                  .filter(
                    f =>
                      f.grid?.layoutId === placement.layoutId &&
                      f.grid?.columnId === placement.columnId
                  )
                  .map(f => f.grid?.order ?? 0),
                -1
              ) + 1
            : undefined;

          return {
            ...section,
            fields: [
              ...section.fields,
              {
                ...newField,
                order: newOrder,
                grid:
                  placement?.layoutId && placement?.columnId
                    ? {
                        layoutId: placement.layoutId,
                        columnId: placement.columnId,
                        order: newGridOrder ?? 0
                      }
                    : undefined
              }
            ]
          };
        }
        return section;
      }),
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);

    const addedSection = updatedConfig.sections.find(section => section.id === sectionId);
    const addedField = addedSection?.fields.find(field => field.id === newField.id) || null;
    if (addedField) {
      setActiveField(addedField);
      setSelectedTab('field');
    }
  };

  const moveField = (
    fieldId: string,
    targetSectionId: string,
    placement?: { layoutId?: string; columnId?: string }
  ) => {
    const existingField = findFieldById(fieldId);
    if (!existingField) return;

    const sectionsWithoutField = config.sections.map(section => ({
      ...section,
      fields: section.fields.filter(f => f.id !== fieldId)
    }));

    const targetSection = sectionsWithoutField.find(section => section.id === targetSectionId);
    if (!targetSection) return;

    const generalFields = targetSection.fields.filter(f => !f.grid);
    const newOrder = Math.max(...generalFields.map(f => f.order), -1) + 1;

    const gridOrder =
      placement?.layoutId && placement?.columnId
        ? Math.max(
            ...targetSection.fields
              .filter(
                f =>
                  f.grid?.layoutId === placement.layoutId &&
                  f.grid?.columnId === placement.columnId
              )
              .map(f => f.grid?.order ?? 0),
            -1
          ) + 1
        : undefined;

    const updatedField: FormField = {
      ...existingField,
      order: placement?.layoutId ? existingField.order : newOrder,
      grid:
        placement?.layoutId && placement?.columnId
          ? {
              layoutId: placement.layoutId,
              columnId: placement.columnId,
              order: gridOrder ?? 0
            }
          : undefined
    };

    const updatedSections = sectionsWithoutField.map(section => {
      if (section.id === targetSectionId) {
        return {
          ...section,
          fields: [...section.fields, updatedField]
        };
      }
      return section;
    });

    const updatedConfig = {
      ...config,
      sections: updatedSections,
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);

    if (activeField?.id === fieldId) {
      const updatedSection = updatedSections.find(section => section.id === targetSectionId);
      const refreshedField =
        updatedSection?.fields.find(field => field.id === fieldId) || null;
      setActiveField(refreshedField);
    }
  };

  const removeGridLayout = (sectionId: string, layoutId: string) => {
    const updatedSections = config.sections.map(section => {
      if (section.id !== sectionId) return section;

      const otherFields = section.fields.filter(
        (field) => !field.grid || field.grid.layoutId !== layoutId
      );
      let nextOrder = Math.max(...otherFields.map(field => field.order), -1) + 1;

      const updatedFields = section.fields.map(field => {
        if (field.grid?.layoutId === layoutId) {
          const updatedField: FormField = {
            ...field,
            grid: undefined,
            order: nextOrder
          };
          nextOrder += 1;
          return updatedField;
        }
        return field;
      });

      return {
        ...section,
        layouts: section.layouts.filter(layout => layout.id !== layoutId),
        fields: updatedFields
      };
    });

    const updatedConfig = {
      ...config,
      sections: updatedSections,
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);

    if (activeField?.grid?.layoutId === layoutId) {
      const updatedSection = updatedSections.find(section => section.id === sectionId);
      const refreshedField =
        updatedSection?.fields.find(field => field.id === activeField.id) || null;
      setActiveField(refreshedField);
    }
  };

  const updateField = (fieldId: string, updates: Partial<FormField>) => {
    const updatedSections = config.sections.map(section => ({
      ...section,
      fields: section.fields.map(field => {
        if (field.id !== fieldId) return field;

        let mergedField: FormField = { ...field, ...updates };
        let validations = [...(mergedField.validations || [])];

        if (updates.required !== undefined) {
          if (updates.required) {
            const hasRequired = validations.some(validation => validation.type === 'required');
            if (!hasRequired) {
              validations.push({
                type: 'required',
                message: `${mergedField.label || 'This field'} is required`
              });
            }
          } else {
            validations = validations.filter(validation => validation.type !== 'required');
          }
        }

        mergedField = {
          ...mergedField,
          validations
        };

        return mergedField;
      })
    }));

    const updatedConfig = {
      ...config,
      sections: updatedSections,
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);

    if (activeField?.id === fieldId) {
      const updatedField =
        updatedConfig.sections
          .flatMap(section => section.fields)
          .find(field => field.id === fieldId) || null;
      setActiveField(updatedField);
    }
  };

  const updateSection = (sectionId: string, updates: Partial<FormSection>) => {
    const updatedConfig = {
      ...config,
      sections: config.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      ),
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);
    
    // Update active section if it's the one being updated
    if (activeSection?.id === sectionId) {
      setActiveSection({ ...activeSection, ...updates });
    }
  };

  const handleSectionSelect = (section: FormSection) => {
    setActiveSection(section);
    setActiveField(null);
    setSelectedTab('section');
  };

  const handleFieldSelect = (field: FormField) => {
    setActiveField(field);
    setActiveSection(null);
    setSelectedTab('field');
  };

  const deleteField = (fieldId: string) => {
    const updatedConfig = {
      ...config,
      sections: config.sections.map(section => ({
        ...section,
        fields: section.fields.filter(field => field.id !== fieldId)
      })),
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);
    setActiveField(null);
  };

  const duplicateField = (fieldId: string) => {
    const field = findFieldById(fieldId);
    if (!field) return;

    const duplicatedField: FormField = {
      ...field,
      id: `field-${Date.now()}`,
      name: `${field.name}_copy`,
      label: `${field.label} (Copy)`,
      order: field.order + 1,
      optionsSource: field.optionsSource,
      grid: field.grid
        ? {
            ...field.grid,
            order: (field.grid.order ?? 0) + 1
          }
        : undefined
    };

    const updatedConfig = {
      ...config,
      sections: config.sections.map(section => {
        if (section.fields.some(f => f.id === fieldId)) {
          return {
            ...section,
            fields: [...section.fields, duplicatedField]
          };
        }
        return section;
      }),
      updatedAt: new Date().toISOString()
    };

    setConfig(updatedConfig);
    onConfigChange?.(updatedConfig);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="form-builder">
        <div className="builder-header">
          <h1>Form Builder</h1>
          <div className="builder-actions">
            <button className="btn btn-primary" onClick={addSection}>
              <Plus size={16} />
              Add Section
            </button>
            <button className="btn btn-secondary" onClick={previewForm}>
              Preview Form
            </button>
            <button className="btn btn-success" onClick={exportJSON}>
              Export JSON
            </button>
          </div>
        </div>
        
        <div className="builder-content">
          <div className="builder-sidebar">
            <FieldPalette />
          </div>
          
          <div className="builder-main">
            <FormCanvas
              config={config}
              activeField={activeField}
              activeSection={activeSection}
              onFieldSelect={handleFieldSelect}
              onSectionSelect={handleSectionSelect}
              onFieldUpdate={updateField}
              onFieldDelete={deleteField}
              onFieldDuplicate={duplicateField}
            onSectionUpdate={updateSection}
            onGridRemove={removeGridLayout}
            />
          </div>
          
          <div className="builder-properties">
            <div className="properties-tabs">
              <button
                type="button"
                className={`tab-btn ${selectedTab === 'field' ? 'active' : ''}`}
                onClick={() => setSelectedTab('field')}
                disabled={!activeField}
              >
                Field Properties
                {activeField && <span className="tab-indicator">•</span>}
              </button>
              <button
                type="button"
                className={`tab-btn ${selectedTab === 'section' ? 'active' : ''}`}
                onClick={() => setSelectedTab('section')}
                disabled={!activeSection}
              >
                Section Properties
                {activeSection && <span className="tab-indicator">•</span>}
              </button>
            </div>
            
            <div className="properties-content">
              {selectedTab === 'field' ? (
                <FieldProperties
                  field={activeField}
                  onFieldUpdate={updateField}
                />
              ) : (
                <SectionProperties
                  section={activeSection}
                  onSectionUpdate={updateSection}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      
      <DragOverlay>
        {draggedItem ? (
          <div className="drag-overlay">
            Dragging {draggedItem}...
          </div>
        ) : activeField ? (
          <div className="drag-overlay">
            Moving {activeField.label}...
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default FormBuilder;


