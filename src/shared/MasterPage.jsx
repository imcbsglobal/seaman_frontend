import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Search, X } from "lucide-react";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import { apiFetch } from "./api";

const inputClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25";

function show(value) {
  if (typeof value === "boolean") return value ? "Active" : "Inactive";
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

function MasterForm({ title, fields, initial, onClose, onSave }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function change(field, e) {
    let value = e.target.value;
    if (field.type === "checkbox") value = e.target.checked;
    else if (field.upper) value = value.toUpperCase();
    setValues((v) => ({ ...v, [field.name]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave(values);
    } catch (err) {
      setError(err.message);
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

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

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
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | row (edit) | {} (new)
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    apiFetch(endpoint)
      .then((data) => {
        // Handle paginated responses
        const rows = data?.results ? data.results : (Array.isArray(data) ? data : []);
        setAllRows(rows);
        setRows(rows);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [endpoint]);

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
  }

  async function remove(row) {
    if (!window.confirm(`Delete this ${noun}?`)) return;
    try {
      await apiFetch(`${endpoint}${row.id}/`, { method: "DELETE" });
      const updatedData = allRows.filter((r) => r.id !== row.id);
      setAllRows(updatedData);
      setRows(updatedData);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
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

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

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

      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-2.5 font-medium">
                  {c.label}
                </th>
              ))}
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-6 text-center text-slate-500">
                  {searchQuery ? `No ${noun}s found matching "${searchQuery}"` : `No ${noun} added yet.`}
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                {columns.map((c, idx) => (
                  <td
                    key={c.key}
                    className={`px-4 py-2.5 ${
                      idx === 0 ? "cursor-pointer font-medium text-tide hover:text-tide-dark" : ""
                    }`}
                    onClick={() => idx === 0 && setEditing(row)}
                  >
                    {show(row[c.key])}
                  </td>
                ))}
                <td className="whitespace-nowrap px-4 py-2.5 text-right">
                  <button
                    onClick={() => setEditing(row)}
                    aria-label={`Edit ${noun}`}
                    className="mr-3 text-tide-dark hover:text-ink transition-colors"
                  >
                    <Pencil size={16} className="inline" />
                  </button>
                  <button
                    onClick={() => remove(row)}
                    aria-label={`Delete ${noun}`}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <Trash2 size={16} className="inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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