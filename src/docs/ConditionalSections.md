# Conditional Section Visibility

This feature allows you to show or hide entire form sections based on the values of other fields in the form. This is useful for creating dynamic forms that adapt to user input.

## How It Works

1. **Business Rules**: Each section can have business rules that control its visibility
2. **Conditions**: Rules evaluate field values using various operators
3. **Actions**: When conditions are met, sections can be shown or hidden
4. **Real-time Updates**: Section visibility updates immediately when field values change

## Setting Up Conditional Sections

### 1. In the Form Builder

1. **Add Fields**: Create the fields that will control section visibility
2. **Configure Sections**: Set up the sections you want to show/hide conditionally
3. **Add Business Rules**: 
   - Click the settings icon (⚙️) on any section header
   - Click "Add Rule" to create a new visibility rule
   - Configure the rule conditions and actions

### 2. Rule Configuration

**Rule Components:**
- **Rule Name**: A descriptive name for the rule
- **When Field**: The field whose value will be checked
- **Condition**: The comparison operator (equals, not equals, contains, etc.)
- **Value**: The value to compare against
- **Action**: Show or Hide the section

**Available Operators:**
- `equals`: Field value exactly matches the specified value
- `notEquals`: Field value does not match the specified value
- `contains`: Field value contains the specified text (for text fields)
- `greaterThan`: Field value is greater than the specified number
- `lessThan`: Field value is less than the specified number
- `isEmpty`: Field has no value (empty, null, or undefined)
- `isNotEmpty`: Field has any value

## Examples

### Example 1: Show Business Section for Business Users

```typescript
// Section with business rule
{
  id: 'business-section',
  title: 'Business Information',
  visible: false, // Initially hidden
  businessRules: [
    {
      name: 'Show for Business Users',
      condition: {
        field: 'user_type',      // Field name to check
        operator: 'equals',      // Comparison type
        value: 'business'        // Value to match
      },
      actions: [
        {
          type: 'show',           // Action to take
          target: 'business-section' // Section ID
        }
      ]
    }
  ],
  fields: [
    // Business-specific fields...
  ]
}
```

### Example 2: Show Advanced Section for Experienced Users

```typescript
{
  id: 'advanced-section',
  title: 'Advanced Questions',
  visible: false,
  businessRules: [
    {
      name: 'Show for 5+ Years Experience',
      condition: {
        field: 'years_experience',
        operator: 'greaterThan',
        value: 5
      },
      actions: [
        {
          type: 'show',
          target: 'advanced-section'
        }
      ]
    }
  ]
}
```

### Example 3: Hide Section When Field is Empty

```typescript
{
  id: 'details-section',
  title: 'Additional Details',
  visible: true, // Initially visible
  businessRules: [
    {
      name: 'Hide when name is empty',
      condition: {
        field: 'full_name',
        operator: 'isEmpty',
        value: null // Not used for isEmpty/isNotEmpty
      },
      actions: [
        {
          type: 'hide',
          target: 'details-section'
        }
      ]
    }
  ]
}
```

## Best Practices

### 1. Initial Visibility
- Set `visible: false` for sections that should be hidden by default
- Set `visible: true` for sections that should be visible by default
- Business rules will override the initial visibility setting

### 2. Field Dependencies
- Ensure the controlling field appears before the conditional section
- Use clear field names that are easy to reference in rules
- Consider the user experience flow when designing dependencies

### 3. Rule Naming
- Use descriptive names for rules (e.g., "Show Business Section for Business Users")
- Include the condition and action in the name for clarity

### 4. Multiple Conditions
- Each section can have multiple business rules
- All matching rules will be applied
- If conflicting rules exist (show vs hide), the last matching rule wins

### 5. Performance
- Rules are evaluated in real-time as users type or change values
- Keep rule logic simple for better performance
- Avoid circular dependencies between sections

## Common Use Cases

1. **User Type Forms**: Show different sections based on user type (individual, business, organization)
2. **Progressive Disclosure**: Reveal additional questions based on previous answers
3. **Conditional Requirements**: Show required fields only when relevant
4. **Survey Logic**: Skip irrelevant sections in surveys and questionnaires
5. **Application Forms**: Show different requirements based on application type

## Troubleshooting

### Section Not Showing/Hiding
1. Check that the field name in the condition matches exactly
2. Verify the field value matches the expected format
3. Ensure the section ID in the action target is correct
4. Check browser console for any JavaScript errors

### Rule Not Triggering
1. Confirm the controlling field has a value
2. Check the operator is appropriate for the field type
3. Verify the comparison value is in the correct format
4. Test with different values to isolate the issue

### Multiple Rules Conflict
1. Review all rules affecting the same section
2. Consider the order of rule evaluation
3. Simplify conflicting rules or combine them
4. Use more specific conditions to avoid conflicts

## Technical Implementation

The conditional section feature is implemented using:
- **Business Rules Engine**: Evaluates conditions in real-time
- **React State Management**: Updates section visibility reactively
- **Form Renderer**: Conditionally renders sections based on visibility state
- **Validation Integration**: Ensures hidden sections don't block form submission
