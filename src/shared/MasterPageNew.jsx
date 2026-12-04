/**
 * Refactored Master Page Using Global Component System
 * This demonstrates how to use centralized components across the application
 */
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  Table,
  SearchBar,
  Modal,
  Input,
  Dropdown,
  ConfirmDialog,
  NotificationContainer,
} from '../components';
import { useNotification } from '../hooks/useNotification';
import { BUTTON_VARIANTS } from '../utils/constants';
import { apiFetch } from './api';
import PageHeader from './PageHeader';

/**
 * Master Form Component
 */
function MasterForm({ title, fields, initial, onClose, onSave, loading }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const handleChange = (fieldName, value) => {
    setValues(prev => ({ ...prev, [fieldName]: value }));
    // Clear error when user starts typing
    if (errors[fieldName]) {
      setErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    fields.forEach(field => {
      if (field.required && !values[field.name]) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      await onSave(values);
    } catch (err) {
      setErrors({ form: err.message });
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

        <div className="grid grid-cols-2 gap-2">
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
                  showPasswordToggle={field.showPasswordToggle}
                  capitalizeFullName={field.capitalizeFullName}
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
            size="sm"
          >
            Cancel
          </Button>
          <Button
            loading={loading}
            onClick={handleSubmit}
            size="sm"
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

  const { notifications, removeNotification, success, error: showError } = useNotification();

  // Load data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const result = await apiFetch(endpoint);
        // Handle paginated responses
        const rows = result?.results ? result.results : (Array.isArray(result) ? result : []);
        setData(rows);
        setError('');
      } catch (err) {
        setError(err.message);
        showError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [endpoint]);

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
      success(
        isEdit
          ? `${noun} updated successfully`
          : `${noun} created successfully`
      );
    } catch (err) {
      showError(`Failed to save ${noun}`);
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
      success(`${noun} deleted successfully`);
    } catch (err) {
      showError(`Failed to delete ${noun}`);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6">
          <PageHeader
            title={title}
            description={description}
            actions={
              <Button icon={Plus} onClick={() => setEditing({})}>
                Add {noun}
              </Button>
            }
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Table Only - No outer container */}
        <div className="space-y-3">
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
            renderCell={(value, key, row) => {
              if (key === 'actions') {
                return (
                  <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => setEditing(value)}
                      className="inline-flex items-center justify-center rounded bg-blue-50 p-1.5 text-blue-600 hover:bg-blue-100 transition-colors"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(value)}
                      className="inline-flex items-center justify-center rounded bg-red-50 p-1.5 text-red-600 hover:bg-red-100 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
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
          initial={editing.id ? editing : defaults}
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

      {/* Notifications */}
      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
        position="top-right"
      />
    </>
  );
}
