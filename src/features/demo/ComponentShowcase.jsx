/**
 * Component Showcase / Demo Page
 * Displays all available global components with examples
 */
import { useState } from 'react';
import {
  Button,
  Input,
  Card,
  Dropdown,
  Tabs,
  Table,
  SearchBar,
  StatusBadge,
  DatePicker,
  Toast,
  ConfirmDialog,
  NotificationContainer,
  PageLayout,
  Breadcrumbs,
  EmptyState,
} from '../../components';
import { useNotification } from '../../hooks/useNotification';
import { BUTTON_VARIANTS, BUTTON_SIZES, STATUS_VARIANTS } from '../../utils/constants';
import { formatCurrency, formatNumber, formatDate } from '../../utils';
import { Plus, Trash2, Edit2, Settings, Bell } from 'lucide-react';

export default function ComponentShowcase() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    status: 'active',
    date: '',
  });

  const { notifications, removeNotification, success, error: showError } = useNotification();

  const demoColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status' },
    { key: 'amount', label: 'Amount' },
  ];

  const demoData = [
    { id: 1, name: 'John Doe', email: 'john@example.com', status: 'active', amount: 1000 },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'pending', amount: 2500 },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', status: 'inactive', amount: 1500 },
    { id: 4, name: 'Sarah Lee', email: 'sarah@example.com', status: 'active', amount: 3000 },
    { id: 5, name: 'Tom Brown', email: 'tom@example.com', status: 'approved', amount: 2000 },
  ];

  const statuses = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Pending', value: 'pending' },
  ];

  const countryOptions = [
    { label: 'India', value: 'IN' },
    { label: 'United States', value: 'US' },
    { label: 'United Kingdom', value: 'UK' },
    { label: 'Australia', value: 'AU' },
  ];

  const tabs = [
    {
      id: 'buttons',
      label: 'Buttons',
      icon: null,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold mb-3">Variants</h3>
            <div className="flex gap-2 flex-wrap">
              <Button variant={BUTTON_VARIANTS.PRIMARY}>Primary</Button>
              <Button variant={BUTTON_VARIANTS.SECONDARY}>Secondary</Button>
              <Button variant={BUTTON_VARIANTS.DANGER}>Danger</Button>
              <Button variant={BUTTON_VARIANTS.SUCCESS}>Success</Button>
              <Button variant={BUTTON_VARIANTS.GHOST}>Ghost</Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Sizes</h3>
            <div className="flex gap-2 flex-wrap items-center">
              <Button size={BUTTON_SIZES.SM}>Small</Button>
              <Button size={BUTTON_SIZES.MD}>Medium</Button>
              <Button size={BUTTON_SIZES.LG}>Large</Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">With Icons</h3>
            <div className="flex gap-2 flex-wrap">
              <Button icon={Plus} iconPosition="left">Add New</Button>
              <Button icon={Trash2} iconPosition="right" variant={BUTTON_VARIANTS.DANGER}>Delete</Button>
              <Button icon={Edit2}>Edit</Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">States</h3>
            <div className="flex gap-2 flex-wrap items-center">
              <Button disabled>Disabled</Button>
              <Button loading>Loading</Button>
              <Button fullWidth>Full Width</Button>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'forms',
      label: 'Forms',
      icon: null,
      content: (
        <div className="space-y-4 max-w-md">
          <Input
            label="Full Name"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            placeholder="Enter your name"
            required
          />

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
            placeholder="your@email.com"
            hint="We'll never share your email"
          />

          <Dropdown
            label="Status"
            options={statuses}
            value={formData.status}
            onChange={value => setFormData({...formData, status: value})}
            searchable
          />

          <DatePicker
            label="Select Date"
            value={formData.date}
            onChange={value => setFormData({...formData, date: value})}
          />

          <div className="flex gap-2">
            <Button variant={BUTTON_VARIANTS.SECONDARY}>Cancel</Button>
            <Button onClick={() => success('Form submitted successfully!')}>Submit</Button>
          </div>
        </div>
      ),
    },
    {
      id: 'data-display',
      label: 'Data Display',
      icon: null,
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold mb-3">Status Badges</h3>
            <div className="flex gap-2 flex-wrap">
              <StatusBadge status="active" />
              <StatusBadge status="inactive" />
              <StatusBadge status="pending" />
              <StatusBadge status="approved" />
              <StatusBadge status="rejected" />
              <StatusBadge status="success" />
              <StatusBadge status="error" />
              <StatusBadge status="warning" />
              <StatusBadge status="info" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Status Badge Sizes</h3>
            <div className="flex gap-2 items-center flex-wrap">
              <StatusBadge status="active" size="sm" />
              <StatusBadge status="active" size="md" />
              <StatusBadge status="active" size="lg" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Formatting Examples</h3>
            <ul className="space-y-2 text-sm">
              <li><strong>Currency:</strong> {formatCurrency(1234.56, 'USD')}</li>
              <li><strong>Number:</strong> {formatNumber(1234567.89)}</li>
              <li><strong>Date:</strong> {formatDate(new Date())}</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Empty State</h3>
            <EmptyState
              title="No data available"
              description="Create your first item to get started"
              action={<Button size="sm">Create Item</Button>}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'tables',
      label: 'Tables',
      icon: null,
      content: (
        <div>
          <Table
            columns={demoColumns}
            data={demoData}
            searchable
            sortable
            paginated
            onRowClick={row => success(`Selected: ${row.name}`)}
          />
        </div>
      ),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: null,
      content: (
        <div className="space-y-3">
          <Button onClick={() => success('Success message', 'Success!')}>
            Show Success
          </Button>
          <Button onClick={() => showError('Error message', 'Error!')}>
            Show Error
          </Button>
          <Button onClick={() => {
            notifications.push({
              id: Date.now(),
              type: 'warning',
              title: 'Warning',
              message: 'This is a warning notification',
            });
          }} variant={BUTTON_VARIANTS.SECONDARY}>
            Show Warning
          </Button>
          <Button onClick={() => setConfirmOpen(true)} variant={BUTTON_VARIANTS.DANGER}>
            Show Confirm Dialog
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageLayout
      header={
        <div>
          <h1 className="text-2xl font-bold text-ink">Component Showcase</h1>
          <p className="text-sm text-slate-600 mt-1">Global UI Component System Examples</p>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Dashboard', path: '/' },
            { label: 'Components', label: 'Components' },
          ]}
        />

        {/* Tabs */}
        <Tabs tabs={tabs} defaultTab="buttons" />

        {/* Cards Example */}
        <div className="grid grid-cols-3 gap-4">
          <Card title="Card 1" description="Simple card">
            <p className="text-sm text-slate-600">Card content goes here</p>
          </Card>

          <Card
            title="Card 2"
            headerAction={<Button size="sm" icon={Settings}>Configure</Button>}
          >
            <p className="text-sm text-slate-600">Card with action button</p>
          </Card>

          <Card title="Card 3" footer={<p className="text-xs text-slate-600">Footer content</p>}>
            <p className="text-sm text-slate-600">Card with footer</p>
          </Card>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Confirm Action"
        message="Are you sure you want to proceed with this action?"
        type="warning"
        confirmText="Proceed"
        cancelText="Cancel"
        onConfirm={() => {
          setConfirmOpen(false);
          success('Action confirmed!');
        }}
        onCancel={() => setConfirmOpen(false)}
      />

      {/* Notifications */}
      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
        position="top-right"
      />
    </PageLayout>
  );
}
