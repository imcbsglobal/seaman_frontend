import SectionHeading from "../../shared/SectionHeading";
import { useState } from 'react';
import { FileText, BarChart3, ChevronRight, Clock } from 'lucide-react';
import QuotationReport from './quotation/index';
import { Button } from '../../components';
import PageHeader from '../../shared/PageHeader';
import { PAGE_WIDTH_CLASS } from '../../utils/uiStyles';

const reportMenuItems = [
  {
    id: 'quotation',
    label: 'Quotation Report',
    description: 'View and analyze saved quotations',
    icon: FileText,
  },
];

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState(null);

  if (selectedReport === 'quotation') {
    return (
      <div className={`${PAGE_WIDTH_CLASS} flex flex-col gap-4`}>
        {/* Back button */}
        <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
          <Button variant="secondary" onClick={() => setSelectedReport(null)}>
            Back to Reports
          </Button>
        </div>
        {/* Report content */}
        <QuotationReport />
      </div>
    );
  }

  return (
    <div className={PAGE_WIDTH_CLASS}>
      <PageHeader icon={BarChart3} title="Reports" description="Select a report to view detailed analytics and data" />

      {/* Reports Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reportMenuItems.map((report) => {
          const Icon = report.icon;
          return (
            <button
              key={report.id}
              onClick={() => setSelectedReport(report.id)}
              className="group relative overflow-hidden ui-panel p-6 transition-all hover:shadow-md hover:border-tide"
            >
              {/* Background accent */}
              <div className="absolute inset-0 bg-gradient-to-br from-tide/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              
              {/* Content */}
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <div className="rounded-lg bg-tide/10 p-2.5">
                    <Icon size={24} className="text-tide" />
                  </div>
                  <ChevronRight size={20} className="text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-tide" />
                </div>
                
                <h3 className="text-lg font-semibold text-slate-900 text-left mb-1">
                  {report.label}
                </h3>
                <p className="text-sm text-slate-600 text-left">
                  {report.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Empty state if no reports */}
      {reportMenuItems.length === 0 && (
        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-md border border-slate-200 bg-slate-50">
          <BarChart3 size={48} className="text-slate-300" />
          <p className="text-slate-500 font-medium">No reports available yet</p>
          <p className="text-sm text-slate-400">More reports coming soon</p>
        </div>
      )}

      {/* Future Reports Section */}
      <div className="mt-12">
        <SectionHeading icon={Clock} className="mb-4">Coming soon</SectionHeading>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Booking Report', description: 'Booking status and tracking' },
            { label: 'Customer Report', description: 'Customer analytics and activity' },
            { label: 'Financial Report', description: 'Revenue and payment analysis' },
          ].map((item, idx) => (
            <div
              key={idx}
              className="rounded-md border border-slate-200 border-dashed bg-slate-50/50 p-6 opacity-50"
            >
              <div className="rounded-lg bg-slate-200 p-2.5 w-fit mb-3">
                <BarChart3 size={24} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-600 mb-1">{item.label}</h3>
              <p className="text-sm text-slate-500">{item.description}</p>
              <p className="mt-3 flex items-center gap-1 text-xs text-slate-500"><Clock size={14} /> Coming soon</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
