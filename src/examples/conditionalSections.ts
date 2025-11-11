import { FormConfig } from '../types/form';

// Example form configuration with conditional section visibility
export const conditionalSectionsExample: FormConfig = {
  id: 'conditional-sections-demo',
  name: 'Conditional Sections Demo',
  description: 'Demonstrates how to show/hide sections based on field values',
  version: '1.0.0',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  sections: [
    {
      id: 'section-1',
      title: 'Basic Information',
      description: 'Please provide your basic information',
      order: 0,
      visible: true,
      businessRules: [],
      layouts: [],
      fields: [
        {
          id: 'field-1',
          type: 'text',
          name: 'full_name',
          label: 'Full Name',
          placeholder: 'Enter your full name',
          description: 'Your legal name as it appears on official documents',
          required: true,
          disabled: false,
          visible: true,
          order: 0,
          validations: [
            { type: 'required', message: 'Full name is required' }
          ],
          businessRules: []
        },
        {
          id: 'field-2',
          type: 'select',
          name: 'user_type',
          label: 'User Type',
          placeholder: 'Select your user type',
          description: 'Choose the type that best describes you',
          required: true,
          disabled: false,
          visible: true,
          order: 1,
          options: [
            { value: 'individual', label: 'Individual' },
            { value: 'business', label: 'Business' },
            { value: 'organization', label: 'Organization' }
          ],
          validations: [
            { type: 'required', message: 'Please select a user type' }
          ],
          businessRules: []
        }
      ]
    },
    {
      id: 'section-2',
      title: 'Business Information',
      description: 'Additional information for business users',
      order: 1,
      visible: false, // Initially hidden
      businessRules: [
        {
          id: 'rule-1',
          name: 'Show Business Section',
          condition: {
            field: 'user_type',
            operator: 'equals',
            value: 'business'
          },
          actions: [
            {
              type: 'show',
              target: 'section-2'
            }
          ]
        }
      ],
      layouts: [],
      fields: [
        {
          id: 'field-3',
          type: 'text',
          name: 'company_name',
          label: 'Company Name',
          placeholder: 'Enter your company name',
          description: 'Legal name of your business',
          required: true,
          disabled: false,
          visible: true,
          order: 0,
          validations: [
            { type: 'required', message: 'Company name is required' }
          ],
          businessRules: []
        },
        {
          id: 'field-4',
          type: 'text',
          name: 'tax_id',
          label: 'Tax ID',
          placeholder: 'Enter your tax identification number',
          description: 'Your business tax identification number',
          required: true,
          disabled: false,
          visible: true,
          order: 1,
          validations: [
            { type: 'required', message: 'Tax ID is required' }
          ],
          businessRules: []
        }
      ]
    },
    {
      id: 'section-3',
      title: 'Organization Details',
      description: 'Additional information for organizations',
      order: 2,
      visible: false, // Initially hidden
      businessRules: [
        {
          id: 'rule-2',
          name: 'Show Organization Section',
          condition: {
            field: 'user_type',
            operator: 'equals',
            value: 'organization'
          },
          actions: [
            {
              type: 'show',
              target: 'section-3'
            }
          ]
        }
      ],
      layouts: [],
      fields: [
        {
          id: 'field-5',
          type: 'text',
          name: 'organization_name',
          label: 'Organization Name',
          placeholder: 'Enter your organization name',
          description: 'Official name of your organization',
          required: true,
          disabled: false,
          visible: true,
          order: 0,
          validations: [
            { type: 'required', message: 'Organization name is required' }
          ],
          businessRules: []
        },
        {
          id: 'field-6',
          type: 'select',
          name: 'organization_type',
          label: 'Organization Type',
          placeholder: 'Select organization type',
          description: 'Type of organization',
          required: true,
          disabled: false,
          visible: true,
          order: 1,
          options: [
            { value: 'nonprofit', label: 'Non-Profit' },
            { value: 'government', label: 'Government' },
            { value: 'educational', label: 'Educational' },
            { value: 'other', label: 'Other' }
          ],
          validations: [
            { type: 'required', message: 'Please select organization type' }
          ],
          businessRules: []
        }
      ]
    },
    {
      id: 'section-4',
      title: 'Contact Information',
      description: 'Your contact details',
      order: 3,
      visible: true,
      businessRules: [],
      layouts: [],
      fields: [
        {
          id: 'field-7',
          type: 'email',
          name: 'email',
          label: 'Email Address',
          placeholder: 'Enter your email address',
          description: 'We will use this to contact you',
          required: true,
          disabled: false,
          visible: true,
          order: 0,
          validations: [
            { type: 'required', message: 'Email is required' },
            { type: 'email', message: 'Please enter a valid email address' }
          ],
          businessRules: []
        },
        {
          id: 'field-8',
          type: 'text',
          name: 'phone',
          label: 'Phone Number',
          placeholder: 'Enter your phone number',
          description: 'Optional contact number',
          required: false,
          disabled: false,
          visible: true,
          order: 1,
          validations: [],
          businessRules: []
        }
      ]
    }
  ],
  businessRules: [],
  settings: {
    submitText: 'Submit Application',
    resetText: 'Reset Form',
    showProgress: true,
    allowSave: true,
    theme: 'default'
  }
};

// Example with multiple conditions
export const advancedConditionalExample: FormConfig = {
  id: 'advanced-conditional-demo',
  name: 'Advanced Conditional Logic Demo',
  description: 'Shows complex conditional section visibility scenarios',
  version: '1.0.0',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  sections: [
    {
      id: 'section-1',
      title: 'Survey Questions',
      description: 'Please answer these questions',
      order: 0,
      visible: true,
      businessRules: [],
      layouts: [],
      fields: [
        {
          id: 'field-1',
          type: 'radio',
          name: 'has_experience',
          label: 'Do you have previous experience?',
          description: 'Select yes if you have relevant experience',
          required: true,
          disabled: false,
          visible: true,
          order: 0,
          options: [
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No' }
          ],
          validations: [
            { type: 'required', message: 'Please select an option' }
          ],
          businessRules: []
        },
        {
          id: 'field-2',
          type: 'number',
          name: 'years_experience',
          label: 'Years of Experience',
          placeholder: 'Enter number of years',
          description: 'How many years of experience do you have?',
          required: false,
          disabled: false,
          visible: true,
          order: 1,
          min: 0,
          max: 50,
          validations: [
            { type: 'min', value: 0, message: 'Experience cannot be negative' },
            { type: 'max', value: 50, message: 'Please enter a reasonable number' }
          ],
          businessRules: []
        }
      ]
    },
    {
      id: 'section-2',
      title: 'Experience Details',
      description: 'Tell us about your experience',
      order: 1,
      visible: false,
      businessRules: [
        {
          id: 'rule-1',
          name: 'Show Experience Section for Yes',
          condition: {
            field: 'has_experience',
            operator: 'equals',
            value: 'yes'
          },
          actions: [
            {
              type: 'show',
              target: 'section-2'
            }
          ]
        }
      ],
      layouts: [],
      fields: [
        {
          id: 'field-3',
          type: 'textarea',
          name: 'experience_description',
          label: 'Describe Your Experience',
          placeholder: 'Please describe your relevant experience...',
          description: 'Provide details about your background',
          required: true,
          disabled: false,
          visible: true,
          order: 0,
          rows: 4,
          validations: [
            { type: 'required', message: 'Please describe your experience' },
            { type: 'minLength', value: 50, message: 'Please provide at least 50 characters' }
          ],
          businessRules: []
        }
      ]
    },
    {
      id: 'section-3',
      title: 'Senior Level Questions',
      description: 'Additional questions for experienced professionals',
      order: 2,
      visible: false,
      businessRules: [
        {
          id: 'rule-2',
          name: 'Show Senior Section for 5+ Years',
          condition: {
            field: 'years_experience',
            operator: 'greaterThan',
            value: 5
          },
          actions: [
            {
              type: 'show',
              target: 'section-3'
            }
          ]
        }
      ],
      layouts: [],
      fields: [
        {
          id: 'field-4',
          type: 'checkbox',
          name: 'leadership_experience',
          label: 'I have leadership experience',
          description: 'Check if you have managed teams or projects',
          required: false,
          disabled: false,
          visible: true,
          order: 0,
          validations: [],
          businessRules: []
        },
        {
          id: 'field-5',
          type: 'multiselect',
          name: 'skills',
          label: 'Advanced Skills',
          description: 'Select all that apply',
          required: false,
          disabled: false,
          visible: true,
          order: 1,
          multiple: true,
          options: [
            { value: 'project_management', label: 'Project Management' },
            { value: 'team_leadership', label: 'Team Leadership' },
            { value: 'strategic_planning', label: 'Strategic Planning' },
            { value: 'mentoring', label: 'Mentoring' }
          ],
          validations: [],
          businessRules: []
        }
      ]
    }
  ],
  businessRules: [],
  settings: {
    submitText: 'Submit Survey',
    resetText: 'Reset',
    showProgress: true,
    allowSave: false,
    theme: 'modern'
  }
};
