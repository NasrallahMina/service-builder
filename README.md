# Dynamic Form Creator

A powerful React-based form builder that allows you to create dynamic service forms with drag-and-drop functionality. Build complex forms with validations, lookups, business rules, and export them as JSON configurations.

## Features

### 🎯 Core Functionality
- **Drag & Drop Interface**: Intuitive form building with drag-and-drop field placement
- **Multiple Field Types**: Support for 16+ field types including text, number, select, date, file upload, and more
- **Real-time Preview**: See your form as you build it
- **JSON Export**: Export form configurations as JSON for use in other applications

### 🔧 Field Types
- **Text Input**: Single-line text fields
- **Textarea**: Multi-line text areas
- **Number**: Numeric inputs with min/max/step validation
- **Email**: Email address fields with built-in validation
- **Password**: Secure password input fields
- **Select**: Dropdown selection fields
- **Multi-Select**: Multiple selection with checkboxes
- **Checkbox**: Single checkbox fields
- **Radio Group**: Radio button groups
- **Date**: Date picker fields
- **Date & Time**: Combined date and time pickers
- **Time**: Time picker fields
- **File Upload**: File upload with multiple file support
- **Hidden**: Hidden form fields
- **Section**: Section headers for organization
- **Divider**: Visual dividers

### ✅ Validation System
- **Required Fields**: Mark fields as required
- **Length Validation**: Min/max length for text fields
- **Range Validation**: Min/max values for numeric fields
- **Pattern Matching**: Custom regex validation
- **Email/URL Validation**: Built-in format validation
- **Custom Validation**: Support for custom validation functions

### 🔍 Lookup System
- **Static Options**: Define options directly in the form
- **API Integration**: Fetch options from REST APIs
- **Database Queries**: Connect to database for dynamic options
- **Filtering**: Support for filtered lookups

### 🎛️ Business Rules Engine
- **Conditional Logic**: Show/hide fields based on conditions
- **Field Dependencies**: Enable/disable fields based on other field values
- **Dynamic Validation**: Set required status dynamically
- **Value Setting**: Auto-populate fields based on conditions

### 🎨 Modern UI
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern Styling**: Clean, professional interface
- **Drag Overlays**: Visual feedback during drag operations
- **Field Properties Panel**: Comprehensive field configuration
- **Real-time Updates**: Instant preview of changes

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd form-creator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Usage

### Building Forms

1. **Add Fields**: Drag fields from the left palette to the form canvas
2. **Configure Properties**: Select a field to edit its properties in the right panel
3. **Set Validations**: Add validation rules for each field
4. **Configure Lookups**: Set up dynamic options for select fields
5. **Preview**: Use the preview mode to test your form
6. **Export**: Export the form configuration as JSON

### Form Configuration Structure

The exported JSON follows this structure:

```json
{
  "id": "form-1",
  "name": "Contact Form",
  "description": "A sample contact form",
  "version": "1.0.0",
  "sections": [
    {
      "id": "section-1",
      "title": "Contact Information",
      "fields": [
        {
          "id": "field-1",
          "type": "text",
          "name": "firstName",
          "label": "First Name",
          "required": true,
          "validations": [
            {
              "type": "required",
              "message": "First name is required"
            }
          ]
        }
      ]
    }
  ],
  "settings": {
    "submitText": "Submit",
    "resetText": "Reset",
    "showProgress": true,
    "allowSave": true,
    "theme": "default"
  }
}
```

### Using Exported Forms

The exported JSON can be used with the included `FormRenderer` component:

```tsx
import FormRenderer from './components/renderer/FormRenderer';
import { importFormConfig } from './utils/export';

const formConfig = importFormConfig(jsonString);

<FormRenderer
  config={formConfig}
  onSubmit={(data) => console.log('Form submitted:', data)}
  onSave={(data) => console.log('Form saved:', data)}
/>
```

## API Reference

### FormConfig Interface

```typescript
interface FormConfig {
  id: string;
  name: string;
  description?: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  sections: FormSection[];
  businessRules: BusinessRule[];
  settings: FormSettings;
}
```

### FormField Interface

```typescript
interface FormField {
  id: string;
  type: FieldType;
  name: string;
  label: string;
  placeholder?: string;
  description?: string;
  defaultValue?: any;
  required: boolean;
  disabled: boolean;
  visible: boolean;
  order: number;
  validations: ValidationRule[];
  lookup?: LookupConfig;
  businessRules: BusinessRule[];
  // ... field-specific properties
}
```

## Customization

### Adding New Field Types

1. Create a new field component in `src/components/fields/`
2. Add the field type to the `FieldType` union in `src/types/form.ts`
3. Update the `FieldRenderer` component to handle the new type
4. Add the field to the palette in `FieldPalette.tsx`

### Custom Validation

Add custom validation functions in `src/utils/validation.ts`:

```typescript
export const validateCustomRule = (rule: ValidationRule, value: any): string | null => {
  // Your custom validation logic
  if (/* validation fails */) {
    return rule.message;
  }
  return null;
};
```

### Styling

The application uses CSS modules and custom CSS classes. Main styles are in `src/App.css`. You can customize:

- Color scheme
- Typography
- Spacing
- Component styling
- Responsive breakpoints

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.