import { useLayoutEffect, useRef } from 'react';
import { Contact, Ship, X } from 'lucide-react';
import { Button } from '../../components';
import SectionHeading from '../../shared/SectionHeading';
import DetailFields, { CustomerDetails } from '../sea-export/DetailFields';

export default function ReportPreview({
  icon, title, summary, customer, shipment, total, onClose, children,
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      className="fixed inset-0 m-auto w-[calc(100vw-2rem)] max-w-5xl overflow-hidden rounded-lg bg-white p-0 shadow-xl backdrop:bg-black/50"
    >
      <div className="flex max-h-[min(90dvh,calc(100dvh-2rem))] flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <SectionHeading icon={icon} className="break-words">{title}</SectionHeading>
          <button
            type="button"
            aria-label="Close preview"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>
        <div className="min-h-0 space-y-4 overflow-y-auto p-4">
          <DetailFields columns="md:grid-cols-4" fields={summary} />
          <div className="grid overflow-hidden rounded-lg border border-slate-200 md:grid-cols-[1fr_2fr]">
            <section className="min-w-0 border-b border-slate-200 bg-slate-50 p-3 md:border-r md:border-b-0">
              <SectionHeading icon={Contact} className="mb-2">Customer details</SectionHeading>
              <CustomerDetails customer={customer} />
            </section>
            <section className="min-w-0 p-3">
              <SectionHeading icon={Ship} className="mb-2">Shipment details</SectionHeading>
              <DetailFields columns="lg:grid-cols-3" fields={shipment} />
            </section>
          </div>
          {children}
        </div>
        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-sm font-medium text-slate-600">Total</span>
            <strong className="text-base font-semibold tabular-nums text-tide">{total}</strong>
          </div>
          <Button variant="secondary" size="sm" onClick={onClose}>Close</Button>
        </footer>
      </div>
    </dialog>
  );
}
