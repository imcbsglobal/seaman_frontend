import SectionHeading from "../../shared/SectionHeading";
import { PanelsTopLeft } from "lucide-react";
/**
 * Global Card Component
 * Container with consistent styling and optional header/footer
 */
export default function Card({
  title,
  icon = PanelsTopLeft,
  subtitle,
  description,
  children,
  footer,
  headerAction,
  noBorder = false,
  noPadding = false,
  className = '',
  bodyClassName = '',
}) {
  return (
    <div className={`ui-panel overflow-hidden ${noBorder ? 'border-0' : ''} ${className}`}>
      {/* Header */}
      {(title || headerAction) && (
        <div className="flex items-start justify-between border-b border-slate-200 px-4 py-3">
          <div>
            {title && <SectionHeading icon={icon}>{title}</SectionHeading>}
            {subtitle && <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>}
            {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
          </div>
          {headerAction && <div className="flex-shrink-0 ml-4">{headerAction}</div>}
        </div>
      )}

      {/* Body */}
      <div className={`${noPadding ? '' : 'p-4'} ${bodyClassName}`}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className="border-t border-slate-100 px-4 py-3 bg-slate-50">
          {footer}
        </div>
      )}
    </div>
  );
}
