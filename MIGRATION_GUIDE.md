# Migration Guide - Using Global Component System

## Overview
This guide shows how to migrate existing pages to use the new global component system.

## Example: Migrating a Master Page

### Before (Using Custom Components)
```jsx
// OLD: src/features/masters/airport.jsx
import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Airport Name" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "JFK" },
  { name: "name", label: "Airport Name", required: true, placeholder: "John F Kennedy International", wide: true },
];

const defaults = { code: "", name: "" };

export default function AirportMaster() {
  return (
    <MasterPage
      title="Airport Master"
      description="Airports used in air freight operations."
      noun="airport"
      endpoint="/masters/airports/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
```

### After (Using Global Components)
```jsx
// NEW: src/features/masters/airport.jsx
import MasterPageNew from "../../shared/MasterPageNew";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Airport Name", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "JFK" },
  { name: "name", label: "Airport Name", required: true, type: "text", placeholder: "John F Kennedy International" },
];

const defaults = { code: "", name: "" };

export default function AirportMaster() {
  return (
    <MasterPageNew
      title="Airport Master"
      description="Airports used in air freight operations."
      noun="airport"
      endpoint="/masters/airports/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
```

## Step-by-Step Migration

### 1. Update Imports
**Old:**
```jsx
import MasterPage from "../../shared/MasterPage";
```

**New:**
```jsx
import MasterPageNew from "../../shared/MasterPageNew";
```

### 2. Update Component Reference
**Old:**
```jsx
<MasterPage {...props} />
```

**New:**
```jsx
<MasterPageNew {...props} />
```

### 3. Update Field Definitions
**Old:**
```jsx
const fields = [
  { name: "code", label: "Code", required: true, upper: true }
];
```

**New:**
```jsx
const fields = [
  { name: "code", label: "Code", required: true, type: "text" }
];
```

### 4. Add Sortable to Columns
**Old:**
```jsx
const columns = [
  { key: "code", label: "Code" }
];
```

**New:**
```jsx
const columns = [
  { key: "code", label: "Code", sortable: true }
];
```

## Migration Path

### Phase 1: Masters Pages
1. ✅ Airport Master
2. ✅ Billing Item Master
3. ✅ Cargo Size Master
4. ✅ Cargo Type Master
5. ✅ Currency Master
6. ✅ Customer Master
7. ✅ Flight Master
8. ✅ Line Master
9. ✅ Location Master
10. ✅ Port Master
11. ✅ Tax Master
12. ✅ Unit Master
13. ✅ Vessel Master

**How to migrate a master page:**
```bash
# 1. Update the import statement
# 2. Change component name from MasterPage to MasterPageNew
# 3. Add sortable: true to columns
# 4. Add type property to fields
# 5. Test the page
```

### Phase 2: Other Modules
- Sea Import/Export pages
- Reports pages
- Dashboard components
- Settings pages

## Component Mapping

### Old Components → New Components

| Old | New | Location |
|-----|-----|----------|
| `MasterPage` | `MasterPageNew` | src/shared/ |
| Custom Button | `Button` | src/components/common/ |
| Custom Input | `Input` | src/components/common/ |
| Custom Table | `Table` | src/components/data/ |
| Custom Form | Built-in forms | src/components/forms/ |
| Inline notifications | `NotificationContainer` | src/components/feedback/ |
| Confirm dialogs | `ConfirmDialog` | src/components/feedback/ |

## Migration Checklist

For each page being migrated:

- [ ] Update imports to use global components
- [ ] Replace custom components with global ones
- [ ] Update styling classes (use Tailwind utilities)
- [ ] Add error handling using `useNotification` hook
- [ ] Update date formatting using `formatDate()` utility
- [ ] Update number/currency formatting using `formatCurrency()` etc.
- [ ] Add loading states
- [ ] Add empty states
- [ ] Test all CRUD operations
- [ ] Test validation
- [ ] Test responsive layout
- [ ] Remove old custom component files if unused

## Breaking Changes

None! The old components still exist and work. This is a gradual migration.

## Rollback Plan

If issues occur:
1. Revert to old component import
2. No data loss
3. Existing functionality preserved

## Performance Considerations

- Global components are optimized
- Memoization in Table component for large datasets
- Pagination built-in for performance
- Search is debounced (can add if needed)

## Troubleshooting

### Issue: Component not found
**Solution**: Check import path - should be from `../components`

### Issue: Styles not applying
**Solution**: Ensure Tailwind CSS is imported in `src/index.css`

### Issue: Date format wrong
**Solution**: Use `formatDate()` utility instead of custom formatting

### Issue: Validation not working
**Solution**: Use `useNotification` hook for showing errors

## Testing After Migration

```jsx
// Test checklist for each page:
1. Can create new item
2. Can edit existing item
3. Can delete item with confirmation
4. Search works
5. Sorting works
6. Pagination works
7. Validation works
8. Error messages display
9. Success messages display
10. Responsive layout works
```

## Examples

### Example 1: Simple Master Page
```jsx
import MasterPageNew from "../../shared/MasterPageNew";

export default function PortMaster() {
  return (
    <MasterPageNew
      title="Port Master"
      description="Ports used in sea freight operations."
      noun="port"
      endpoint="/masters/ports/"
      columns={[
        { key: "code", label: "Code", sortable: true },
        { key: "name", label: "Port Name", sortable: true },
        { key: "country", label: "Country", sortable: true },
      ]}
      fields={[
        { name: "code", label: "Code", required: true, type: "text" },
        { name: "name", label: "Port Name", required: true, type: "text" },
        { name: "country", label: "Country", required: true, type: "text" },
      ]}
      defaults={{ code: "", name: "", country: "" }}
    />
  );
}
```

### Example 2: Page with Custom Logic
```jsx
import { useState } from 'react';
import { Button, Card, Table, SearchBar } from '../components';
import { useNotification } from '../hooks/useNotification';
import { apiFetch } from '../shared/api';

export default function CustomPage() {
  const [data, setData] = useState([]);
  const { success, error } = useNotification();

  const handleSave = async (formData) => {
    try {
      await apiFetch('/api/endpoint/', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      success('Saved successfully');
      // Refresh data
    } catch (err) {
      error('Failed to save');
    }
  };

  return (
    <Card title="My Page">
      <SearchBar />
      <Table columns={columns} data={data} />
      <Button onClick={() => handleSave(data)}>Save</Button>
    </Card>
  );
}
```

## Support

Refer to `GLOBAL_COMPONENTS_GUIDE.md` for detailed component documentation.

For questions, check the demo page at `ComponentShowcase.jsx`.
