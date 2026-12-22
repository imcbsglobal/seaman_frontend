/**
 * RequiredLabel Component
 * Displays a label with a red asterisk for required fields
 */
export default function RequiredLabel({ children, className = "" }) {
  return (
    <label className={className}>
      {children}
      <span className="text-red-600 font-bold"> *</span>
    </label>
  );
}
