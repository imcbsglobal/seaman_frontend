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
    <div className={`w-full ${className}`}>
      {header && <div className="mb-6">{header}</div>}
      {children}
    </div>
  );
}
