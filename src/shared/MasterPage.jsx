import { useEffect, useState } from "react";
import { Clipboard, Pencil, Plus, Trash2, Search, X } from "lucide-react";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import { apiFetch } from "./api";
import Table from "../components/data/Table";
import Button from "../components/common/Button";
import { useToast } from "../context/useToast";
import { extractErrorMessage } from "../utils/errorFormatter";

const inputClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25";

function show(value) {
  if (typeof value === "boolean") return value ? "Active" : "Inactive";
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

function MasterForm({ title, fields, initial, onClose, onSave }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  function change(field, e) {
    let value = e.target.value;
    if (field.type === "checkbox") value = e.target.checked;
    else if (field.upper) value = value.toUpperCase();
    setValues((v) => ({ ...v, [field.name]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } catch (err) {
      const errorMsg = extractErrorMessage(err);
      showToast(errorMsg, 'error');
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) =>
            f.type === "checkbox" ? (
              <label key={f.name} className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={!!values[f.name]}
                  onChange={(e) => change(f, e)}
                  className="size-4 rounded border-slate-300"
                />
                {f.label}
              </label>
            ) : (
              <label key={f.name} className={`block text-sm font-medium text-slate-700 ${f.wide ? "sm:col-span-2" : ""}`}>
                {f.label}
                <input
                  type={f.type ?? "text"}
                  step={f.step}
                  min={f.min}
                  maxLength={f.maxLength}
                  required={f.required}
                  placeholder={f.placeholder}
                  value={values[f.name] ?? ""}
                  onChange={(e) => change(f, e)}
                  autoComplete="off"
                  className={inputClass}
                />
                {f.hint && <span className="mt-1 block text-xs font-normal text-slate-500">{f.hint}</span>}
              </label>
            )
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-tide px-4 py-2.5 text-sm font-semibold text-white hover:bg-tide-dark disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function MasterPage({ title, description, noun, endpoint, columns, fields, defaults }) {
  const [rows, setRows] = useState([]);
  const [allRows, setAllRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | row (edit) | {} (new)
  const [searchQuery, setSearchQuery] = useState("");
  const { showToast, confirmToast } = useToast();

  useEffect(() => {
    apiFetch(endpoint)
      .then((data) => {
        // Handle paginated responses
        const rows = data?.results ? data.results : (Array.isArray(data) ? data : []);
        setAllRows(rows);
        setRows(rows);
      })
      .catch((e) => {
        const errorMsg = extractErrorMessage(e);
        showToast(errorMsg, 'error');
      })
      .finally(() => setLoading(false));
  }, [endpoint, showToast]);

  // Filter rows based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setRows(allRows);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = allRows.filter((row) =>
      columns.some((col) => {
        const value = row[col.key];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(query);
      })
    );
    setRows(filtered);
  }, [searchQuery, allRows, columns]);

  async function save(values) {
    const isEdit = Boolean(editing.id);
    await apiFetch(isEdit ? `${endpoint}${editing.id}/` : endpoint, {
      method: isEdit ? "PUT" : "POST",
      body: JSON.stringify(values),
    });
    const updatedData = await apiFetch(endpoint);
    // Handle paginated responses
    const rows = updatedData?.results ? updatedData.results : (Array.isArray(updatedData) ? updatedData : []);
    setAllRows(rows);
    setRows(rows);
    setEditing(null);
    showToast(`${noun} ${isEdit ? "updated" : "created"}`, "success");
  }

  async function remove(row) {
    if (!(await confirmToast(`Delete this ${noun}?`, "Delete"))) return;
    try {
      await apiFetch(`${endpoint}${row.id}/`, { method: "DELETE" });
      const updatedData = allRows.filter((r) => r.id !== row.id);
      setAllRows(updatedData);
      setRows(updatedData);
      showToast(`${noun} deleted`, "success");
    } catch (err) {
      const errorMsg = extractErrorMessage(err);
      showToast(errorMsg, 'error');
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader icon={Clipboard}
        title={title}
        description={description}
        actions={
          <button
            onClick={() => setEditing({})}
            className="inline-flex items-center gap-2 rounded-md bg-tide px-4 py-2.5 text-sm font-semibold text-white hover:bg-tide-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide"
          >
            <Plus size={16} /> Add {noun}
          </button>
        }
      />

      {/* Search Bar */}
      <div className="mb-4 flex gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5">
        <Search size={20} className="flex-shrink-0 text-slate-400" />
        <input
          type="text"
          placeholder={`Search ${noun}s...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 outline-none text-sm placeholder-slate-500"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <Table
        columns={[
          ...columns.map((column, index) => ({
            ...column,
            render: (value, row) => index === 0
              ? <button onClick={() => setEditing(row)} className="font-medium text-tide hover:text-tide-dark">{show(value)}</button>
              : show(value),
          })),
          {
            key: "actions",
            label: "Actions",
            sortable: false,
            className: "text-right whitespace-nowrap",
            render: (_, row) => (
              <>
                <button onClick={() => setEditing(row)} aria-label={`Edit ${noun}`} className="mr-3 text-tide-dark hover:text-ink transition-colors">
                  <Pencil size={16} className="inline" />
                </button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => remove(row)}
                  aria-label={`Delete ${noun}`}
                  title={`Delete ${noun}`}
                />
              </>
            ),
          },
        ]}
        data={rows}
        loading={loading}
        searchable={false}
        sortable={false}
        paginated={false}
        emptyState={{
          title: searchQuery ? `No ${noun}s found matching "${searchQuery}"` : `No ${noun} added yet.`,
        }}
      />

      {editing && (
        <MasterForm
          title={editing.id ? `Edit ${noun}` : `Add ${noun}`}
          fields={fields}
          initial={editing.id ? editing : defaults}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}