import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { FieldType } from '../../types/form';
import { 
  Type, 
  FileText, 
  Hash, 
  Mail, 
  Lock, 
  ChevronDown, 
  CheckSquare, 
  Radio, 
  Calendar, 
  Clock, 
  Upload, 
  EyeOff,
  Square,
  Minus,
  LayoutGrid,
  Columns,
  Grid3x3,
  Rows
} from 'lucide-react';

interface FieldItem {
  type: FieldType;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const fieldItems: FieldItem[] = [
  {
    type: 'text',
    label: 'Text Input',
    icon: <Type size={16} />,
    description: 'Single line text input'
  },
  {
    type: 'textarea',
    label: 'Textarea',
    icon: <FileText size={16} />,
    description: 'Multi-line text input'
  },
  {
    type: 'number',
    label: 'Number',
    icon: <Hash size={16} />,
    description: 'Numeric input'
  },
  {
    type: 'email',
    label: 'Email',
    icon: <Mail size={16} />,
    description: 'Email address input'
  },
  {
    type: 'password',
    label: 'Password',
    icon: <Lock size={16} />,
    description: 'Password input'
  },
  {
    type: 'select',
    label: 'Select',
    icon: <ChevronDown size={16} />,
    description: 'Dropdown selection'
  },
  {
    type: 'multiselect',
    label: 'Multi Select',
    icon: <CheckSquare size={16} />,
    description: 'Multiple selection'
  },
  {
    type: 'checkbox',
    label: 'Checkbox',
    icon: <CheckSquare size={16} />,
    description: 'Single checkbox'
  },
  {
    type: 'radio',
    label: 'Radio Group',
    icon: <Radio size={16} />,
    description: 'Radio button group'
  },
  {
    type: 'date',
    label: 'Date',
    icon: <Calendar size={16} />,
    description: 'Date picker'
  },
  {
    type: 'datetime',
    label: 'Date & Time',
    icon: <Calendar size={16} />,
    description: 'Date and time picker'
  },
  {
    type: 'time',
    label: 'Time',
    icon: <Clock size={16} />,
    description: 'Time picker'
  },
  {
    type: 'file',
    label: 'File Upload',
    icon: <Upload size={16} />,
    description: 'File upload input'
  },
  {
    type: 'hidden',
    label: 'Hidden Field',
    icon: <EyeOff size={16} />,
    description: 'Hidden input field'
  },
  {
    type: 'section',
    label: 'Section',
    icon: <Square size={16} />,
    description: 'Section header'
  },
  {
    type: 'divider',
    label: 'Divider',
    icon: <Minus size={16} />,
    description: 'Visual divider'
  }
];

interface LayoutItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  columns: number[];
}

const layoutItems: LayoutItem[] = [
  {
    id: 'grid-1',
    label: 'Full Width Row',
    description: '1 column (12 units)',
    icon: <Rows size={16} />,
    columns: [12]
  },
  {
    id: 'grid-2',
    label: 'Two Column Grid',
    description: '6 / 6 split',
    icon: <Columns size={16} />,
    columns: [6, 6]
  },
  {
    id: 'grid-3',
    label: 'Three Column Grid',
    description: '4 / 4 / 4 split',
    icon: <LayoutGrid size={16} />,
    columns: [4, 4, 4]
  },
  {
    id: 'grid-4',
    label: 'Sidebar Layout',
    description: '3 / 9 split',
    icon: <Grid3x3 size={16} />,
    columns: [3, 9]
  }
];

interface DraggableFieldProps {
  field: FieldItem;
}

interface DraggableLayoutProps {
  layout: LayoutItem;
}

const DraggableField: React.FC<DraggableFieldProps> = ({ field }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `field-${field.type}`,
    data: {
      type: 'field',
      fieldType: field.type,
      label: field.label
    }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`field-palette-item ${isDragging ? 'dragging' : ''}`}
    >
      <div className="field-icon">{field.icon}</div>
      <div className="field-info">
        <div className="field-label">{field.label}</div>
        <div className="field-description">{field.description}</div>
      </div>
    </div>
  );
};

const DraggableLayout: React.FC<DraggableLayoutProps> = ({ layout }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `layout-${layout.id}`,
    data: {
      type: 'grid-layout',
      layoutId: layout.id,
      columns: layout.columns,
      label: layout.label
    }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`field-palette-item layout-item ${isDragging ? 'dragging' : ''}`}
    >
      <div className="field-icon">{layout.icon}</div>
      <div className="field-info">
        <div className="field-label">{layout.label}</div>
        <div className="field-description">{layout.description}</div>
      </div>
    </div>
  );
};

const FieldPalette: React.FC = () => {
  return (
    <div className="field-palette">
      <div className="palette-header">
        <h3>Form Fields</h3>
        <p>Drag fields to the form builder</p>
      </div>
      <div className="palette-content">
        {fieldItems.map((field) => (
          <DraggableField key={field.type} field={field} />
        ))}
      </div>

      <div className="palette-header layout-header">
        <h3>Layout Blocks</h3>
        <p>Drag grids to organize your form</p>
      </div>
      <div className="palette-content">
        {layoutItems.map((layout) => (
          <DraggableLayout key={layout.id} layout={layout} />
        ))}
      </div>
    </div>
  );
};

export default FieldPalette;



