import { useState } from "react";
import { Trash2 } from "lucide-react";
import PageHeader from "../../../shared/PageHeader";
import { apiFetch } from "../../../shared/api";
import { useToast } from "../../../context/useToast.js";
import {
  Button,
  Card,
  ConfirmDialog,
} from "../../../components";
import { BUTTON_SIZES, BUTTON_VARIANTS } from "../../../utils/constants";
import { PAGE_WIDTH_CLASS } from "../../../utils/uiStyles";

const AVAILABLE_TABLES = [
  { id: "quotations", label: "Quotations", category: "Transactions", note: "Cascade deletes line items" },
  { id: "customers", label: "Customers", category: "Masters" },
  { id: "lines", label: "Lines", category: "Masters" },
  { id: "ports", label: "Ports", category: "Masters" },
  { id: "airports", label: "Airports", category: "Masters" },
  { id: "vessels", label: "Vessels", category: "Masters" },
  { id: "flights", label: "Flights", category: "Masters" },
  { id: "billing_items", label: "Billing Items", category: "Masters" },
  { id: "cargo_types", label: "Cargo Types", category: "Masters" },
  { id: "cargo_sizes", label: "Cargo Sizes", category: "Masters" },
  { id: "units", label: "Units", category: "Masters" },
  { id: "locations", label: "Locations", category: "Masters" },
];

export default function ClearDataPage() {
  const [loading, setLoading] = useState(false);
  const [confirmStep, setConfirmStep] = useState(0);
  const [selectedTables, setSelectedTables] = useState([]);
  const { showToast } = useToast();

  function toggleTable(tableId) {
    setSelectedTables((prev) =>
      prev.includes(tableId)
        ? prev.filter((id) => id !== tableId)
        : [...prev, tableId]
    );
  }

  function selectAll() {
    setSelectedTables(AVAILABLE_TABLES.map((t) => t.id));
  }

  function deselectAll() {
    setSelectedTables([]);
  }

  function startClear() {
    setConfirmStep(1);
  }

  function handleCancel() {
    if (loading) return;
    setConfirmStep(0);
  }

  async function runClear() {
    setLoading(true);
    try {
      const response = await apiFetch("/developer/clear-data/", {
        method: "POST",
        body: JSON.stringify({ tables: selectedTables }),
      });

      if (response.total_deleted !== undefined) {
        const count = selectedTables.length;
        showToast(`${response.total_deleted} records deleted from ${count} table(s)`, 'success');
        setSelectedTables([]);
      } else {
        showToast('Failed to clear data', 'error');
      }
    } catch (err) {
      console.error("Clear data error:", err);
      showToast(err.message || "Error clearing data", 'error');
    } finally {
      setLoading(false);
      setConfirmStep(0);
    }
  }

  // Group tables by category
  const groupedTables = {};
  AVAILABLE_TABLES.forEach((table) => {
    if (!groupedTables[table.category]) {
      groupedTables[table.category] = [];
    }
    groupedTables[table.category].push(table);
  });

  const selectedLabels = selectedTables
    .map((id) => AVAILABLE_TABLES.find((t) => t.id === id)?.label)
    .filter(Boolean);
  const cascadeNote = selectedTables.includes("quotations")
    ? " Clearing Quotations also deletes its line items."
    : "";

  return (
    <div className={PAGE_WIDTH_CLASS}>
      <PageHeader
        title="Clear Data"
        description="Select which tables to truncate"
      />



      <Card
        className="mt-4"
        title="Select tables to clear"
        subtitle={`${selectedTables.length} of ${AVAILABLE_TABLES.length} selected`}
        headerAction={
          <div className="flex items-center gap-1">
            <Button
              size={BUTTON_SIZES.SM}
              variant={BUTTON_VARIANTS.GHOST}
              onClick={selectAll}
              disabled={loading}
            >
              Select all
            </Button>
            <Button
              size={BUTTON_SIZES.SM}
              variant={BUTTON_VARIANTS.GHOST}
              onClick={deselectAll}
              disabled={loading || selectedTables.length === 0}
            >
              Deselect all
            </Button>
            <Button
              size={BUTTON_SIZES.SM}
              variant={BUTTON_VARIANTS.DANGER}
              icon={Trash2}
              loading={loading}
              onClick={startClear}
              disabled={selectedTables.length === 0}
            >
              {`Clear ${selectedTables.length} table(s)`}
            </Button>
          </div>
        }
      >
        {Object.entries(groupedTables).map(([category, tables]) => (
          <div key={category} className="mb-4 last:mb-0">
            <p className="mb-2 text-sm font-semibold text-slate-700">{category}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {tables.map((table) => {
                const checked = selectedTables.includes(table.id);
                return (
                  <label
                    key={table.id}
                    title={table.note}
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors focus-within:ring-2 focus-within:ring-tide/25 ${
                      checked
                        ? "border-red-300 bg-red-50 text-red-900"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTable(table.id)}
                      className="size-4 cursor-pointer accent-tide"
                    />
                    <span className="truncate">{table.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </Card>

      {/* First confirmation */}
      <ConfirmDialog
        isOpen={confirmStep === 1}
        type="danger"
        title={`Clear ${selectedTables.length} table(s)?`}
        message={`You are about to delete all records from: ${selectedLabels.join(", ")}.${cascadeNote}`}
        confirmText="Yes, clear selected"
        cancelText="Cancel"
        onConfirm={() => setConfirmStep(2)}
        onCancel={handleCancel}
      />

      {/* Final confirmation */}
      <ConfirmDialog
        isOpen={confirmStep === 2}
        type="danger"
        title="Final confirmation"
        message="This is your last chance. This action cannot be undone."
        confirmText="Permanently delete"
        cancelText="Cancel"
        loading={loading}
        onConfirm={runClear}
        onCancel={handleCancel}
      />

    </div>
  );
}