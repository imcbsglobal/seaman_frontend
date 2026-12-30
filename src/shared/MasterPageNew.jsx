/**
 * Refactored Master Page Using Global Component System
 * This demonstrates how to use centralized components across the application
 */
import { useEffect, useState } from 'react';
import { Clipboard, Plus, Pencil, Trash2 } from 'lucide-react';
import {
  Button,
  Table,
  Modal,
  Input,
  Dropdown,
  ConfirmDialog,
} from '../components';
import { useAuth } from '../features/auth/AuthContext';
import { useToast } from '../context/useToast.js';
import { BUTTON_VARIANTS } from '../utils/constants';
import { extractErrorMessage } from '../utils/errorFormatter';
import { apiFetch } from './api';
import PageHeader from './PageHeader';

/**
 * Master Form Component
 */
function MasterForm({ title, fields, initial, onClose, onSave, loading }) {
  const { showToast } = useToast();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  // Update values when initial prop changes
  useEffect(() => {
    setValues(initial);
    // Clear any validation errors when initial values change
    setErrors({});
  }, [initial]);

  const handleChange = (fieldName, value) => {
    const field = fields.find(item => item.name === fieldName);
    const normalizedValue = field?.upper && typeof value === 'string'
      ? value.toUpperCase()
      : value;
    setValues(prev => ({ ...prev, [fieldName]: normalizedValue }));
    // Clear error when user starts typing
    if (errors[fieldName]) {
      setErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    fields.forEach(field => {
      // Skip validation for readOnly fields (auto-generated codes)
      if (field.readOnly) return;
      if (field.required && !values[field.name]) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length) {
      showToast("Complete the required fields before saving.", "error");
    }
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      const normalizedValues = fields.reduce((result, field) => {
        if (field.upper && typeof result[field.name] === 'string') {
          result[field.name] = result[field.name].toUpperCase();
        }
        return result;
      }, { ...values });
      await onSave(normalizedValues);
    } catch (err) {
      setErrors({ form: extractErrorMessage(err) });
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-2">
        {errors.form && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-2 text-xs text-red-700 mb-2">
            {errors.form}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {fields.map(field => {
            if (field.type === 'checkbox') {
              return (
                <div key={field.name} className="col-span-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={!!values[field.name]}
                      onChange={e => handleChange(field.name, e.target.checked)}
                      className="size-3.5 rounded border-slate-300"
                    />
                    {field.label}
                  </label>
                </div>
              );
            }

            if (field.type === 'dropdown') {
              return (
                <div key={field.name} className={field.wide ? 'col-span-2' : 'col-span-1'}>
                  <Dropdown
                    label={field.label}
                    options={field.options}
                    value={values[field.name] || ''}
                    onChange={value => handleChange(field.name, value)}
                    error={errors[field.name]}
                    required={field.required}
                  />
                </div>
              );
            }

            return (
              <div key={field.name} className={field.wide ? 'col-span-2' : 'col-span-1'}>
                <Input
                  label={field.label}
                  type={field.type || 'text'}
                  value={values[field.name] || ''}
                  onChange={e => handleChange(field.name, e.target.value)}
                  error={errors[field.name]}
                  hint={field.hint}
                  required={field.required}
                  maxLength={field.maxLength}
                  placeholder={field.placeholder}
                  className={field.upper ? 'uppercase' : ''}
                  showPasswordToggle={field.showPasswordToggle}
                  disabled={field.readOnly}
                  title={field.readOnly ? `${field.label} is auto-generated` : ''}
                />
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 mt-3">
          <Button
            variant={BUTTON_VARIANTS.SECONDARY}
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            loading={loading}
            onClick={handleSubmit}
          >
            Save
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Refactored Master Page Component
 * NOTE: The Master dropdown is rendered by MasterPageWithNav (the layout),
 * so it must NOT be rendered again in this file.
 */
export default function MasterPageNew({
  title,
  description,
  noun,
  endpoint,
  columns,
  fields,
  defaults,
}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [nextCode, setNextCode] = useState(null);

  const { showToast } = useToast();
  const { session } = useAuth();

  // Load data
  useEffect(() => {
    // Only load if user is authenticated
    if (!session) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        const result = await apiFetch(endpoint);
        // Handle paginated responses
        const rows = result?.results ? result.results : (Array.isArray(result) ? result : []);
        setData(rows);
        setError('');
      } catch (err) {
        const message = extractErrorMessage(err);
        setError(message);
        showToast(`Failed to load ${noun}: ${message}`, 'error');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [endpoint, showToast, session]);

  // Fetch next code for customer or user
  const fetchNextCode = async () => {
    try {
      // Check if this is a customer or user endpoint
      if (endpoint.includes('customers')) {
        const result = await apiFetch(`${endpoint}next_code/`);
        console.log('✓ Fetched next customer code:', result?.code);
        return result?.code || null;
      } else if (endpoint.includes('users')) {
        const result = await apiFetch(`${endpoint}next_code/`);
        console.log('✓ Fetched next user code:', result?.code);
        return result?.code || null;
      }
      return null;
    } catch (err) {
      console.error('✗ Failed to fetch next code:', err);
      showToast(`Failed to load ${noun} code: ${extractErrorMessage(err)}`, 'error');
      return null;
    }
  };

  // Save (create or update)
  const handleSave = async (values) => {
    try {
      const isEdit = Boolean(editing?.id);
      const url = isEdit ? `${endpoint}${editing.id}/` : endpoint;
      const method = isEdit ? 'PUT' : 'POST';

      await apiFetch(url, {
        method,
        body: JSON.stringify(values),
      });

      // Refresh data
      const result = await apiFetch(endpoint);
      // Handle paginated responses
      const rows = result?.results ? result.results : (Array.isArray(result) ? result : []);
      setData(rows);
      setEditing(null);
      showToast(
        isEdit
          ? `${noun} updated successfully`
          : `${noun} created successfully`,
        'success'
      );
    } catch (err) {
      showToast(`Failed to save ${noun}: ${extractErrorMessage(err)}`, 'error');
      throw err;
    }
  };

  // Delete
  const handleDelete = async () => {
    try {
      setDeleting(true);
      await apiFetch(`${endpoint}${deleteConfirm.id}/`, { method: 'DELETE' });

      setData(data.filter(item => item.id !== deleteConfirm.id));
      setDeleteConfirm(null);
      showToast(`${noun} deleted successfully`, 'success');
    } catch (err) {
      showToast(`Failed to delete ${noun}: ${extractErrorMessage(err)}`, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="mx-auto w-full max-w-7xl">
        <PageHeader icon={Clipboard}
          title={title}
          description={description}
          actions={
            <Button icon={Plus} onClick={async () => {
              // Fetch next code for customer or user
              console.log('🔄 Add button clicked, fetching next code...');
              const code = await fetchNextCode();
              console.log('📝 Initial values:', { code, defaults });
              const initialValues = code 
                ? { ...defaults, code }
                : defaults;
              console.log('✓ Setting editing state with:', initialValues);
              setEditing(initialValues);
            }}>
              Add {noun}
            </Button>
          }
        />

        {/* Error Alert */}
        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Table Only - No outer container */}
        <div className="space-y-4">
          <Table
            columns={[
              ...columns,
              {
                key: 'actions',
                label: 'Actions',
                sortable: false,
                width: 'w-24',
              },
            ]}
            data={data.map(item => ({
              ...item,
              actions: item, // Pass the entire row for action handlers
            }))}
            loading={loading}
            searchable={true}
            sortable
            paginated
            emptyState={{
              title: `No ${noun}s found`,
              description: `Create your first ${noun} to get started`,
            }}
            renderCell={(value, key) => {
              if (key === 'actions') {
                return (
                  <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                    <Button
                      onClick={() => setEditing(value)}
                      variant="secondary"
                      size="sm"
                      icon={Pencil}
                      title="Edit"
                    >
                    </Button>
                    <Button
                      onClick={() => setDeleteConfirm(value)}
                      variant="danger"
                      size="sm"
                      icon={Trash2}
                      title="Delete"
                    >
                    </Button>
                  </div>
                );
              }
              return value;
            }}
          />
        </div>
      </div>

      {/* Edit Form Modal */}
      {editing !== null && (
        <MasterForm
          title={editing.id ? `Edit ${noun}` : `Add ${noun}`}
          fields={fields}
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
          loading={loading}
        />
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <ConfirmDialog
          isOpen={true}
          title="Delete Item"
          message={`Are you sure you want to delete this ${noun}? This action cannot be undone.`}
          type="danger"
          confirmText="Delete"
          cancelText="Cancel"
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </>
  );
}
