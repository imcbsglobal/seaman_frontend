import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Global Breadcrumbs Component
 */
export default function Breadcrumbs({
  items = [], // [{label: string, path?: string}, ...]
  className = '',
}) {
  return (
    <nav className={`flex items-center gap-1 text-xs text-slate-600 ${className}`}>
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1">
          {item.path ? (
            <Link
              to={item.path}
              className="hover:text-tide hover:underline transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-900 font-medium">{item.label}</span>
          )}
          {idx < items.length - 1 && <ChevronRight size={14} className="text-slate-400" />}
        </div>
      ))}
    </nav>
  );
}
