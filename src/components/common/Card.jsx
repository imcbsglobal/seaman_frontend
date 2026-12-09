/**
 * Global Card Component
 * Container with consistent styling and optional header/footer
 */
export default function Card({
  title,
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
    <div className={`overflow-hidden rounded-md bg-white shadow-sm ${noBorder ? '' : 'border border-slate-200'} ${className}`}>
      {/* Header */}
      {(title || headerAction) && (
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-3.5">
          <div>
            {title && <h3 className="text-base font-semibold text-ink">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>}
            {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
          </div>
          {headerAction && <div className="flex-shrink-0 ml-4">{headerAction}</div>}
        </div>
      )}

      {/* Body */}
      <div className={`${noPadding ? '' : 'px-5 py-4'} ${bodyClassName}`}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className="border-t border-slate-100 px-5 py-3 bg-slate-50">
          {footer}
        </div>
      )}
    </div>
  );
}
