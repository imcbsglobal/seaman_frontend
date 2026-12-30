import SectionHeading from "./SectionHeading";
import { useEffect } from "react";
import { Clipboard, X } from "lucide-react";

export default function Modal({ title, onClose, wide, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full ${wide ? "max-w-3xl" : "max-w-2xl"} max-h-[90vh] rounded-lg bg-white shadow-xl flex flex-col`}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 shrink-0">
          <SectionHeading icon={Clipboard}>{title}</SectionHeading>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-tide"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 overflow-y-auto [scrollbar-gutter:stable]">{children}</div>
      </div>
    </div>
  );
}