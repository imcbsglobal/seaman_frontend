export default function PageHeader({
  title,
  description,
  actions,
  className = "",
  titleClassName = "text-2xl font-semibold text-ink",
  spacing = "normal",
}) {
  const spacingClass = spacing === "none" ? "" : spacing === "compact" ? "mb-3" : "mb-6";

  return (
    <div className={`${spacingClass} flex flex-wrap items-start justify-between gap-3 ${className}`}>
      <div>
        <h1 className={titleClassName}>{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}