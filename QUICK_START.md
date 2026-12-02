# Global UI Component System - Quick Start

## 🚀 Get Started in 5 Minutes

### 1. Import What You Need
```jsx
import { Button, Input, Table, Card } from '../components';
import { formatDate, isValidEmail } from '../utils';
```

### 2. Use Components

#### Button
```jsx
<Button onClick={handleClick}>Click Me</Button>
<Button variant="danger" icon={Trash2}>Delete</Button>
<Button loading>Saving...</Button>
```

#### Input
```jsx
<Input
  label="Email"
  type="email"
  value={email}
  onChange={e => setEmail(e.target.value)}
  error={emailError}
/>
```

#### Table
```jsx
<Table
  columns={[
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' }
  ]}
  data={rows}
  searchable
  sortable
  paginated
/>
```

#### Card
```jsx
<Card title="My Card" description="Card description">
  Content here
</Card>
```

#### Notifications
```jsx
const { success, error } = useNotification();

success('Item saved!');
error('Something went wrong');
```

### 3. Format Data
```jsx
formatDate(new Date())                    // "15-12-2026"
formatCurrency(1000, 'USD')               // "$1,000.00"
formatNumber(1234567)                     // "1,234,567.00"
```

### 4. Validate Input
```jsx
isValidEmail('test@example.com')           // true
isValidPhone('1234567890')                 // true
isValidDate('15-12-2026')                  // true
```

## 📋 Common Patterns

### Form with Validation
```jsx
import { Input, Button, Card } from '../components';
import { isValidEmail } from '../utils';

function MyForm() {
  const [data, setData] = useState({ email: '', name: '' });
  const [errors, setErrors] = useState({});

  const handleSubmit = () => {
    const newErrors = {};
    if (!data.email) newErrors.email = 'Required';
    if (!isValidEmail(data.email)) newErrors.email = 'Invalid email';
    setErrors(newErrors);
  };

  return (
    <Card title="Form">
      <Input
        label="Name"
        value={data.name}
        onChange={e => setData({...data, name: e.target.value})}
        error={errors.name}
      />
      <Input
        label="Email"
        type="email"
        value={data.email}
        onChange={e => setData({...data, email: e.target.value})}
        error={errors.email}
      />
      <Button onClick={handleSubmit}>Submit</Button>
    </Card>
  );
}
```

### Data Table with Search
```jsx
import { Table, SearchBar, Card } from '../components';
import { useState } from 'react';

function MyTable() {
  const [search, setSearch] = useState('');
  const [data] = useState([...]);

  return (
    <Card title="Data">
      <SearchBar value={search} onChange={setSearch} />
      <Table
        columns={[
          { key: 'id', label: 'ID', sortable: true },
          { key: 'name', label: 'Name', sortable: true }
        ]}
        data={data}
        searchable
        sortable
        paginated
      />
    </Card>
  );
}
```

### Delete with Confirmation
```jsx
import { ConfirmDialog, Button } from '../components';
import { useState } from 'react';

function DeleteItem() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Button
        variant="danger"
        onClick={() => setConfirmOpen(true)}
      >
        Delete
      </Button>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Item"
        message="Are you sure?"
        type="danger"
        onConfirm={() => {
          // Delete logic
          setConfirmOpen(false);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
```

## 🎨 Available Variants

### Button Variants
```jsx
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="danger">Danger</Button>
<Button variant="success">Success</Button>
<Button variant="ghost">Ghost</Button>
```

### Button Sizes
```jsx
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>
```

### Status Badge Variants
```jsx
<StatusBadge status="active" />
<StatusBadge status="inactive" />
<StatusBadge status="pending" />
<StatusBadge status="approved" />
<StatusBadge status="rejected" />
<StatusBadge status="error" />
<StatusBadge status="warning" />
```

## 📁 File Locations

| Component | Path |
|-----------|------|
| Button | `src/components/common/Button.jsx` |
| Input | `src/components/common/Input.jsx` |
| Table | `src/components/data/Table.jsx` |
| Card | `src/components/common/Card.jsx` |
| DatePicker | `src/components/forms/DatePicker.jsx` |
| Toast | `src/components/feedback/Toast.jsx` |

## 🔧 Constants

```jsx
import {
  BUTTON_VARIANTS,     // 'primary', 'secondary', 'danger', etc.
  BUTTON_SIZES,        // 'sm', 'md', 'lg'
  STATUS_VARIANTS,     // 'active', 'inactive', 'pending', etc.
  PAGINATION_OPTIONS,  // [10, 25, 50, 100]
  DATE_FILTERS,        // 'today', 'yesterday', 'this_month'
} from '../utils/constants';
```

## 🌍 Global Theme

The theme is controlled in `src/index.css`:

```css
--color-ink: #0e2233;      /* Primary dark */
--color-tide: #1f8a8a;     /* Brand blue */
--color-foam: #f3f6f7;     /* Light background */
--color-brass: #c8963e;    /* Accent orange */
```

Change these values and all components update automatically!

## ✅ Common Tasks

### Show Success Message
```jsx
const { success } = useNotification();
success('Operation completed successfully');
```

### Show Error Message
```jsx
const { error } = useNotification();
error('Something went wrong');
```

### Format a Date
```jsx
import { formatDate } from '../utils';
const formatted = formatDate(new Date());  // "15-12-2026"
```

### Format Currency
```jsx
import { formatCurrency } from '../utils';
const formatted = formatCurrency(1234.56, 'USD');  // "$1,234.56"
```

### Validate Email
```jsx
import { isValidEmail } from '../utils';
if (isValidEmail(email)) {
  // Email is valid
}
```

### Create a Confirmation Dialog
```jsx
import { ConfirmDialog } from '../components';

<ConfirmDialog
  isOpen={true}
  title="Delete?"
  message="Are you sure?"
  onConfirm={handleDelete}
  onCancel={handleCancel}
/>
```

## 📚 Need More Info?

- **Component Details**: See `GLOBAL_COMPONENTS_GUIDE.md`
- **Migration Guide**: See `MIGRATION_GUIDE.md`
- **Live Examples**: Check `ComponentShowcase.jsx`

## 🎓 Key Principles

1. **Import from centralized location**: `import { Button } from '../components'`
2. **Use constants**: `BUTTON_VARIANTS.PRIMARY` instead of hardcoding strings
3. **Consistent formatting**: Use utility functions for all data formatting
4. **Error handling**: Always show validation errors to users
5. **Accessibility**: Components include ARIA labels

## 🚀 You're Ready!

Start using global components in your next page. It's that simple!

---

**Questions?** Refer to the full guide: `GLOBAL_COMPONENTS_GUIDE.md`
