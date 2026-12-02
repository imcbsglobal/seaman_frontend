import { InboxIcon } from 'lucide-react';

/**
 * Global Empty State Component
 * Displayed when no data is available
 */
export default function EmptyState({
  title = 'No data',
  description = 'Nothing to display',
  icon: Icon = InboxIcon,
  action,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 ${className}`}>
      <Icon size={48} className="text-slate-300 mb-3" />
      <h3 className="text-base font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-600 mb-4">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
