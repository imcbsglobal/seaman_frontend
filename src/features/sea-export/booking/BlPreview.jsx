import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Printer, X } from "lucide-react";
import BillOfLading from "./BillOfLading";

const iconBtn =
  "grid size-8 place-items-center rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-tide";

// Full-screen preview of the Ocean Bill of Lading, one BL per page.
export default function BlPreview({ job, bls, startIndex = 0, original, onClose }) {
  const [i, setI] = useState(startIndex);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const last = bls.length - 1;

  return (
    <div role="dialog" aria-modal="true" aria-label="B/L printout" className="fixed inset-0 z-50 flex flex-col bg-slate-200">
      {/* Print only the sheet */}
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          body * { visibility: hidden !important; }
          #bl-sheet, #bl-sheet * { visibility: visible !important; }
          #bl-sheet { position: fixed; inset: 0; margin: 0; box-shadow: none; }
        }
      `}</style>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 bg-white px-4 py-2">
        <h2 className="mr-2 text-base font-semibold text-ink">B/L Printout</h2>

        <button className={iconBtn} onClick={() => setI(0)} disabled={i === 0} aria-label="First page">
          <ChevronsLeft size={16} />
        </button>
        <button className={iconBtn} onClick={() => setI(i - 1)} disabled={i === 0} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        <span className="px-1 text-sm text-slate-600">
          Page {i + 1} of {bls.length}
        </span>
        <button className={iconBtn} onClick={() => setI(i + 1)} disabled={i === last} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
        <button className={iconBtn} onClick={() => setI(last)} disabled={i === last} aria-label="Last page">
          <ChevronsRight size={16} />
        </button>

        <div className="ml-auto flex gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-tide bg-tide px-3 text-sm font-medium text-white hover:bg-tide-dark focus-visible:outline-2 focus-visible:outline-tide"
          >
            <Printer size={15} /> Print
          </button>
          <button
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-tide"
          >
            <X size={15} /> Close
          </button>
        </div>
      </div>

      <div className="flex flex-1 justify-center overflow-auto p-6">
        <BillOfLading job={job} bl={bls[i]} original={original} />
      </div>
    </div>
  );
}