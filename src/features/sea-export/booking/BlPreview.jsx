import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Printer, X } from "lucide-react";
import BillOfLading from "./BillOfLading";
import { Button } from "../../../components";
import { ICON_BUTTON_CLASS } from "../../../utils/uiStyles";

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

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-3">
        <h2 className="mr-2 text-2xl font-semibold text-ink">B/L Printout</h2>

        <button className={ICON_BUTTON_CLASS} onClick={() => setI(0)} disabled={i === 0} aria-label="First page">
          <ChevronsLeft size={16} />
        </button>
        <button className={ICON_BUTTON_CLASS} onClick={() => setI(i - 1)} disabled={i === 0} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        <span className="px-1 text-sm text-slate-600">
          Page {i + 1} of {bls.length}
        </span>
        <button className={ICON_BUTTON_CLASS} onClick={() => setI(i + 1)} disabled={i === last} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
        <button className={ICON_BUTTON_CLASS} onClick={() => setI(last)} disabled={i === last} aria-label="Last page">
          <ChevronsRight size={16} />
        </button>

        <div className="ml-auto flex gap-2">
          <Button
            onClick={() => window.print()}
            icon={Printer}
          >
            Print
          </Button>
          <Button
            onClick={onClose}
            variant="secondary"
            icon={X}
          >
            Close
          </Button>
        </div>
      </div>

      <div className="flex flex-1 justify-center overflow-auto p-6">
        <BillOfLading job={job} bl={bls[i]} original={original} />
      </div>
    </div>
  );
}