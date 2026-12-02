/**
 * Global Page Layout Component
 * Consistent page structure with header and content area
 */
export default function PageLayout({
  header,
  children,
  className = '',
}) {
  return (
    <div className={`h-full w-full bg-foam overflow-hidden flex flex-col ${className}`}>
      {/* Header */}
      {header && (
        <div className="flex-shrink-0 border-b border-slate-200 bg-white px-6 py-4">
          {header}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {children}
      </div>
    </div>
  );
}
