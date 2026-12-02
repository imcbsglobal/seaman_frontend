# Global UI Component System - Implementation Guide

## Overview
This guide explains how to use the centralized UI component system across the SEAMAN ERP application.

## Quick Start

### Import Components
```jsx
// Import from the centralized components index
import {
  Button,
  Input,
  Card,
  Table,
  SearchBar,
  Pagination,
  StatusBadge,
  DatePicker,
  Toast,
  ConfirmDialog,
} from '../components';

// Import utilities
import {
  formatDate,
  formatCurrency,
  formatNumber,
  isValidEmail,
  getToday,
} from '../utils';
```

## Component Usage

### 1. Button Component
```jsx
import { Button } from '../components';
import { BUTTON_VARIANTS, BUTTON_SIZES } from '../utils';
import { Plus, Trash2 } from 'lucide-react';

// Basic button
<Button onClick={handleSave}>Save</Button>

// With variants
<Button variant={BUTTON_VARIANTS.PRIMARY}>Primary</Button>
<Button variant={BUTTON_VARIANTS.SECONDARY}>Secondary</Button>
<Button variant={BUTTON_VARIANTS.DANGER}>Delete</Button>
<Button variant={BUTTON_VARIANTS.SUCCESS}>Approve</Button>
<Button variant={BUTTON_VARIANTS.GHOST}>Cancel</Button>

// With sizes
<Button size={BUTTON_SIZES.SM}>Small</Button>
<Button size={BUTTON_SIZES.MD}>Medium</Button>
<Button size={BUTTON_SIZES.LG}>Large</Button>

// With icons
<Button icon={Plus} iconPosition="left">Add New</Button>
<Button icon={Trash2} iconPosition="right" variant={BUTTON_VARIANTS.DANGER}>Delete</Button>

// Loading state
<Button loading>Saving...</Button>

// Disabled state
<Button disabled>Disabled</Button>

// Full width
<Button fullWidth>Full Width Button</Button>
```

### 2. Input Component
```jsx
import { Input } from '../components';

// Text input
<Input
  label="Name"
  placeholder="Enter name"
  required
  value={name}
  onChange={e => setName(e.target.value)}
/>

// With validation
<Input
  label="Email"
  type="email"
  error={emailError}
  hint="We'll never share your email"
  value={email}
  onChange={e => setEmail(e.target.value)}
/>

// Different input types
<Input type="email" label="Email" />
<Input type="number" label="Quantity" min="0" />
<Input type="tel" label="Phone" />
<Input type="password" label="Password" />
<Input type="textarea" label="Comments" />
```

### 3. Dropdown Component
```jsx
import { Dropdown } from '../components';

// Basic dropdown
<Dropdown
  label="Select Status"
  options={[
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ]}
  value={status}
  onChange={setStatus}
/>

// Searchable dropdown
<Dropdown
  label="Select Country"
  options={countries}
  value={country}
  onChange={setCountry}
  searchable
/>

// Multi-select dropdown
<Dropdown
  label="Select Tags"
  options={tags}
  value={selectedTags}
  onChange={setSelectedTags}
  multi
/>

// With clearable option
<Dropdown
  label="Select"
  options={items}
  value={item}
  onChange={setItem}
  clearable
/>
```

### 4. Card Component
```jsx
import { Card } from '../components';

// Simple card
<Card title="Transactions">
  {/* Content here */}
</Card>

// Card with description
<Card
  title="Orders"
  description="Manage your orders"
>
  {/* Content here */}
</Card>

// Card with action
<Card
  title="Settings"
  headerAction={<Button size="sm">Configure</Button>}
>
  {/* Content here */}
</Card>

// Card with footer
<Card
  title="Summary"
  footer={<div className="flex justify-end gap-2">...</div>}
>
  {/* Content here */}
</Card>
```

### 5. Table Component
```jsx
import { Table } from '../components';

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'date', label: 'Date', sortable: true },
];

<Table
  columns={columns}
  data={rows}
  loading={loading}
  error={error}
  searchable
  sortable
  paginated
  selectable
  onRowClick={row => console.log(row)}
  onSelectionChange={selected => console.log(selected)}
  emptyState={{
    title: 'No data',
    description: 'Create your first item',
  }}
/>
```

### 6. SearchBar Component
```jsx
import { SearchBar } from '../components';

<SearchBar
  value={searchQuery}
  onChange={setSearchQuery}
  placeholder="Search items..."
/>
```

### 7. StatusBadge Component
```jsx
import { StatusBadge } from '../components';

// Basic usage
<StatusBadge status="active" />
<StatusBadge status="inactive" />
<StatusBadge status="pending" />
<StatusBadge status="approved" />
<StatusBadge status="rejected" />

// Different sizes
<StatusBadge status="active" size="sm" />
<StatusBadge status="active" size="md" />
<StatusBadge status="active" size="lg" />

// Outline variant
<StatusBadge status="active" outline />
```

### 8. DatePicker Component
```jsx
import { DatePicker } from '../components';

<DatePicker
  label="Start Date"
  value={startDate}
  onChange={setStartDate}
  placeholder="DD-MM-YYYY"
/>
```

### 9. Toast Notification
```jsx
import { NotificationContainer } from '../components';
import { useNotification } from '../hooks/useNotification';

function MyComponent() {
  const { notifications, removeNotification, success, error } = useNotification();

  const handleSave = async () => {
    try {
      await saveData();
      success('Data saved successfully');
    } catch (err) {
      error(err.message);
    }
  };

  return (
    <>
      <button onClick={handleSave}>Save</button>
      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
      />
    </>
  );
}
```

### 10. Confirmation Dialog
```jsx
import { ConfirmDialog } from '../components';
import { useState } from 'react';

function MyComponent() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <button onClick={() => setConfirmOpen(true)}>Delete</button>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Item"
        message="Are you sure? This action cannot be undone."
        type="danger"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={() => {
          // Handle deletion
          setConfirmOpen(false);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
```

## Utility Functions

### Date Utilities
```jsx
import {
  formatDate,
  parseDate,
  formatDateTime,
  toISODate,
  getToday,
  getYesterday,
  getStartOfMonth,
  getEndOfMonth,
  getDateRange,
  isToday,
  isThisMonth,
} from '../utils';

// Format date to DD-MM-YYYY
formatDate(new Date()); // "15-12-2026"
formatDate("2026-12-15T10:30:00Z"); // "15-12-2026"

// Parse DD-MM-YYYY to Date
const date = parseDate("15-12-2026");

// Format with time
formatDateTime(new Date()); // "15-12-2026 10:30"

// Get today
getToday(); // "15-12-2026"
getYesterday(); // "14-12-2026"

// Get month boundaries
getStartOfMonth(); // "01-12-2026"
getEndOfMonth(); // "31-12-2026"

// Get date range for presets
getDateRange('today'); // {startDate: "15-12-2026", endDate: "15-12-2026"}
getDateRange('this_month'); // {startDate: "01-12-2026", endDate: "31-12-2026"}

// Check dates
isToday(new Date()); // true
isThisMonth(new Date()); // true
```

### Format Utilities
```jsx
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatFileSize,
  formatDisplay,
  truncateText,
} from '../utils';

// Currency formatting
formatCurrency(1000, 'USD', 2); // "$1,000.00"
formatCurrency(1000, 'INR', 2); // "₹1,000.00"

// Number formatting
formatNumber(1000.5); // "1,000.50"

// Percentage
formatPercentage(85.5); // "85.50%"

// File size
formatFileSize(1024 * 1024 * 5); // "5.00 MB"

// Display formatting
formatDisplay(true); // "Yes"
formatDisplay(false); // "No"
formatDisplay(null); // "—"

// Truncate
truncateText("Very long text", 10); // "Very lo..."
```

### Validation Utilities
```jsx
import {
  isValidEmail,
  isValidPhone,
  isValidNumber,
  isValidDate,
  validatePassword,
  getValidationMessage,
} from '../utils';

// Validation checks
isValidEmail("test@example.com"); // true
isValidPhone("1234567890"); // true
isValidNumber("123.45"); // true
isValidDate("15-12-2026"); // true

// Password validation
const result = validatePassword("Pass123!@");
// {valid: true, strength: 'strong', messages: []}

// Get validation message
getValidationMessage('Email', 'email'); // "Email must be a valid email address"
getValidationMessage('Password', 'minLength', {length: 8}); // "Password must be at least 8 characters"
```

## Common Patterns

### Form with Validation
```jsx
import { Input, Button, Card } from '../components';
import { isValidEmail, getValidationMessage } from '../utils';
import { useState } from 'react';

function MyForm() {
  const [data, setData] = useState({ email: '', name: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!data.email) newErrors.email = 'Email is required';
    else if (!isValidEmail(data.email)) newErrors.email = 'Invalid email';

    if (!data.name) newErrors.name = 'Name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      // Submit form
    }
  };

  return (
    <Card title="Form" className="max-w-md">
      <div className="space-y-4">
        <Input
          label="Name"
          value={data.name}
          onChange={e => setData({...data, name: e.target.value})}
          error={errors.name}
          required
        />
        <Input
          label="Email"
          type="email"
          value={data.email}
          onChange={e => setData({...data, email: e.target.value})}
          error={errors.email}
          required
        />
        <div className="flex gap-2">
          <Button variant="secondary">Cancel</Button>
          <Button onClick={handleSubmit}>Submit</Button>
        </div>
      </div>
    </Card>
  );
}
```

### Data Table with Filters
```jsx
import { Table, SearchBar, Card } from '../components';
import { useState, useMemo } from 'react';

function DataTable() {
  const [data, setData] = useState([...]);
  const [search, setSearch] = useState('');

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <Card title="Users">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search users..."
        className="mb-4"
      />
      <Table
        columns={columns}
        data={data}
        searchable
        sortable
        paginated
      />
    </Card>
  );
}
```

## Theme Customization

The global theme is controlled in `src/index.css`. To change colors globally:

```css
@theme {
  --color-ink: #0e2233;        /* Primary dark color */
  --color-tide: #1f8a8a;       /* Primary brand color */
  --color-foam: #f3f6f7;       /* Light background */
  --color-brass: #c8963e;      /* Accent color */
}
```

All components automatically use these colors. No component-level changes needed.

## Best Practices

1. **Use centralized imports**: Import from `src/components` and `src/utils`
2. **Reuse components**: Don't create duplicates; modify existing components
3. **Follow naming**: Use constants like `BUTTON_VARIANTS`, `STATUS_VARIANTS`
4. **Consistent styling**: Use Tailwind utilities; avoid inline styles
5. **Error handling**: Always handle and display validation errors
6. **Date formatting**: Always use `formatDate()` for consistency
7. **Accessibility**: Use ARIA labels and semantic HTML
8. **Responsive**: Design mobile-first with Tailwind

## Migration Checklist

When converting existing pages to use global components:

- [ ] Replace custom buttons with `Button` component
- [ ] Replace custom inputs with `Input` component
- [ ] Replace custom tables with `Table` component
- [ ] Replace date strings with `formatDate()` utility
- [ ] Replace inline notifications with `useNotification` hook
- [ ] Replace dialogs with `ConfirmDialog` component
- [ ] Update error messages to use `getValidationMessage()`
- [ ] Test all functionality
- [ ] Remove duplicated code from old components

## File Structure

```
src/
├── components/
│   ├── common/              # Button, Input, Card, Dropdown, Tabs
│   ├── data/                # Table, Pagination, SearchBar
│   ├── data-display/        # StatusBadge, EmptyState
│   ├── forms/               # DatePicker, FormField, etc.
│   ├── feedback/            # Toast, ConfirmDialog, etc.
│   ├── layout/              # PageLayout, Breadcrumbs
│   └── index.js             # Main export file
├── hooks/
│   └── useNotification.js   # Notification management hook
├── utils/
│   ├── constants.js         # Global constants
│   ├── dateUtils.js         # Date formatting/parsing
│   ├── formatUtils.js       # Data formatting
│   ├── validationUtils.js   # Validation functions
│   └── index.js             # Main export file
└── index.css                # Theme configuration
```

## Support & Questions

Refer to individual component files for detailed prop documentation.
All components include JSDoc comments and prop examples.
