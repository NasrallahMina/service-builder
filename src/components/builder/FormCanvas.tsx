import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FormConfig, FormField, FormSection, SectionGridColumn, SectionGridLayout } from '../../types/form';
import FieldRenderer from '../fields/FieldRenderer';
import SectionBusinessRules from './SectionBusinessRules';
import { GripVertical, Trash2, Copy, Settings, ChevronDown, ChevronUp, Edit2, Check, X } from 'lucide-react';

interface FormCanvasProps {
  config: FormConfig;
  activeField: FormField | null;
  activeSection: FormSection | null;
  onFieldSelect: (field: FormField) => void;
  onSectionSelect: (section: FormSection) => void;
  onFieldUpdate: (fieldId: string, updates: Partial<FormField>) => void;
  onFieldDelete: (fieldId: string) => void;
  onFieldDuplicate: (fieldId: string) => void;
  onSectionUpdate: (sectionId: string, updates: Partial<FormSection>) => void;
  onGridRemove: (sectionId: string, layoutId: string) => void;
}

interface DraggableFieldProps {
  field: FormField;
  isActive: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<FormField>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

const DraggableField: React.FC<DraggableFieldProps> = ({
  field,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: field.id,
    data: {
      type: 'form-field',
      field
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`canvas-field ${isActive ? 'active' : ''} ${isDragging ? 'dragging' : ''}`}
      onClick={onSelect}
    >
      <div className="field-handle" {...attributes} {...listeners}>
        <GripVertical size={16} />
      </div>
      
      <div className="field-content">
        <div className="field-preview">
          <FieldRenderer
            field={field}
            value={field.defaultValue || ''}
            onChange={() => {}}
            onBlur={() => {}}
            disabled={true}
          />
        </div>
        
        <div className="field-actions">
          <button
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            title="Duplicate"
          >
            <Copy size={14} />
          </button>
          <button
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

interface DroppableSectionProps {
  section: FormSection;
  allFields: FormField[];
  allSections: FormSection[];
  activeField: FormField | null;
  activeSection: FormSection | null;
  onFieldSelect: (field: FormField) => void;
  onSectionSelect: (section: FormSection) => void;
  onFieldUpdate: (fieldId: string, updates: Partial<FormField>) => void;
  onFieldDelete: (fieldId: string) => void;
  onFieldDuplicate: (fieldId: string) => void;
  onSectionUpdate: (sectionId: string, updates: Partial<FormSection>) => void;
  onGridRemove: (sectionId: string, layoutId: string) => void;
}

interface GridColumnProps {
  sectionId: string;
  layout: SectionGridLayout;
  column: SectionGridColumn;
  fields: FormField[];
  activeField: FormField | null;
  onFieldSelect: (field: FormField) => void;
  onFieldUpdate: (fieldId: string, updates: Partial<FormField>) => void;
  onFieldDelete: (fieldId: string) => void;
  onFieldDuplicate: (fieldId: string) => void;
}

const GridColumnContainer: React.FC<GridColumnProps> = ({
  sectionId,
  layout,
  column,
  fields,
  activeField,
  onFieldSelect,
  onFieldUpdate,
  onFieldDelete,
  onFieldDuplicate
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `${layout.id}-${column.id}`,
    data: {
      sectionId,
      layoutId: layout.id,
      columnId: column.id
    }
  });

  const sortedFields = [...fields].sort(
    (a, b) => (a.grid?.order ?? 0) - (b.grid?.order ?? 0)
  );

  return (
    <div
      ref={setNodeRef}
      className={`grid-column ${isOver ? 'grid-drop-active' : ''}`}
    >
      <SortableContext items={sortedFields.map(f => f.id)} strategy={verticalListSortingStrategy}>
        <div className="grid-column-inner">
          {column.title && <div className="grid-column-title">{column.title}</div>}
          {sortedFields.length === 0 ? (
            <div className="grid-column-placeholder">Drop fields here</div>
          ) : (
            sortedFields.map(field => (
              <DraggableField
                key={field.id}
                field={field}
                isActive={activeField?.id === field.id}
                onSelect={() => onFieldSelect(field)}
                onUpdate={(updates) => onFieldUpdate(field.id, updates)}
                onDelete={() => onFieldDelete(field.id)}
                onDuplicate={() => onFieldDuplicate(field.id)}
              />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
};

const DroppableSection: React.FC<DroppableSectionProps> = ({
  section,
  allFields,
  allSections,
  activeField,
  activeSection,
  onFieldSelect,
  onSectionSelect,
  onFieldUpdate,
  onFieldDelete,
  onFieldDuplicate,
  onSectionUpdate,
  onGridRemove
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(section.title);
  
  const { setNodeRef, isOver } = useDroppable({
    id: section.id,
    data: {
      sectionId: section.id
    }
  });

  const sortedFields = [...section.fields].sort((a, b) => a.order - b.order);
  const generalFields = sortedFields.filter(field => !field.grid);
  const layouts = section.layouts || [];

  const handleStartEdit = () => {
    setEditTitle(section.title);
    setIsEditingTitle(true);
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle !== section.title) {
      onSectionUpdate(section.id, { title: editTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleCancelEdit = () => {
    setEditTitle(section.title);
    setIsEditingTitle(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveTitle();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const isActiveSection = activeSection?.id === section.id;

  return (
    <div
      ref={setNodeRef}
      className={`canvas-section ${isOver ? 'drag-over' : ''} ${isActiveSection ? 'active-section' : ''}`}
      onClick={(e) => {
        // Only select section if clicking on the section itself, not on fields or buttons
        if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.section-header')) {
          onSectionSelect(section);
        }
      }}
    >
      <div className="section-header">
        <div className="section-info">
          <div className="section-title-container">
            {isEditingTitle ? (
              <div className="section-title-editor">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={handleKeyPress}
                  onBlur={handleSaveTitle}
                  className="section-title-input"
                  autoFocus
                />
                <div className="title-edit-actions">
                  <button
                    type="button"
                    onClick={handleSaveTitle}
                    className="title-action-btn save"
                    title="Save"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="title-action-btn cancel"
                    title="Cancel"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="section-title-display">
                <h3>{section.title}</h3>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="edit-title-btn"
                  title="Edit section title"
                >
                  <Edit2 size={14} />
                </button>
              </div>
            )}
          </div>
          <div className="section-meta">
            <span className="field-count">{section.fields.length} fields</span>
            {section.businessRules.length > 0 && (
              <span className="rules-count">{section.businessRules.length} rules</span>
            )}
          </div>
        </div>
        <div className="section-actions">
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className={`section-settings-btn ${showSettings ? 'active' : ''}`}
            title="Section settings"
          >
            <Settings size={16} />
            {showSettings ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {section.description && (
        <p className="section-description builder-section-description">
          {section.description}
        </p>
      )}

      {showSettings && (
        <div className="section-settings">
          <SectionBusinessRules
            section={section}
            allFields={allFields}
            allSections={allSections}
            onSectionUpdate={onSectionUpdate}
          />
        </div>
      )}
      
      {layouts.map((layout) => (
        <div key={layout.id} className="canvas-grid">
          <div className="grid-toolbar">
            <div className="grid-toolbar-info">
              <span className="grid-title">{layout.title || 'Grid layout'}</span>
              <span className="grid-meta">
                {layout.columns.length} {layout.columns.length === 1 ? 'column' : 'columns'}
              </span>
            </div>
            <div className="grid-toolbar-actions">
              <button
                type="button"
                className="grid-remove-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onGridRemove(section.id, layout.id);
                }}
              >
                <Trash2 size={14} />
                Remove grid
              </button>
            </div>
          </div>
          <div
            className={`grid-columns gap-${layout.gap || 'md'}`}
            style={{
              gridTemplateColumns: layout.columns
                .map((column) => `${column.width}fr`)
                .join(' ')
            }}
          >
            {layout.columns.map((column) => {
              const columnFields = section.fields.filter(
                (field) =>
                  field.grid?.layoutId === layout.id &&
                  field.grid?.columnId === column.id
              );
              return (
                <GridColumnContainer
                  key={column.id}
                  sectionId={section.id}
                  layout={layout}
                  column={column}
                  fields={columnFields}
                  activeField={activeField}
                  onFieldSelect={onFieldSelect}
                  onFieldUpdate={onFieldUpdate}
                  onFieldDelete={onFieldDelete}
                  onFieldDuplicate={onFieldDuplicate}
                />
              );
            })}
          </div>
        </div>
      ))}

      {(generalFields.length > 0 || layouts.length === 0) && (
        <SortableContext items={generalFields.map(f => f.id)} strategy={verticalListSortingStrategy}>
          <div className="section-fields">
            {generalFields.length === 0 ? (
              <div className="empty-section">
                <p>Drag fields here to build your form</p>
              </div>
            ) : (
              generalFields.map((field) => (
                <DraggableField
                  key={field.id}
                  field={field}
                  isActive={activeField?.id === field.id}
                  onSelect={() => onFieldSelect(field)}
                  onUpdate={(updates) => onFieldUpdate(field.id, updates)}
                  onDelete={() => onFieldDelete(field.id)}
                  onDuplicate={() => onFieldDuplicate(field.id)}
                />
              ))
            )}
          </div>
        </SortableContext>
      )}
    </div>
  );
};

const FormCanvas: React.FC<FormCanvasProps> = ({
  config,
  activeField,
  activeSection,
  onFieldSelect,
  onSectionSelect,
  onFieldUpdate,
  onFieldDelete,
  onFieldDuplicate,
  onSectionUpdate,
  onGridRemove
}) => {
  const allFields = config.sections.flatMap(section => section.fields);
  
  return (
    <div className="form-canvas">
      <div className="canvas-header">
        <h2>{config.name}</h2>
        <p>{config.description}</p>
      </div>
      
      <div className="canvas-content">
        {config.sections.map((section) => (
          <DroppableSection
            key={section.id}
            section={section}
            allFields={allFields}
            allSections={config.sections}
            activeField={activeField}
            activeSection={activeSection}
            onFieldSelect={onFieldSelect}
            onSectionSelect={onSectionSelect}
            onFieldUpdate={onFieldUpdate}
            onFieldDelete={onFieldDelete}
            onFieldDuplicate={onFieldDuplicate}
            onSectionUpdate={onSectionUpdate}
            onGridRemove={onGridRemove}
          />
        ))}
      </div>
    </div>
  );
};

export default FormCanvas;


