export default function SectionHeading({ icon: Icon, children, as: Heading = "h2", className = "" }) {
  return (
    <Heading className={`flex items-center gap-2 text-xs font-semibold leading-4 text-slate-800 ${className}`}>
      <Icon size={15} className="text-tide" aria-hidden="true" />
      {children}
    </Heading>
  );
}
