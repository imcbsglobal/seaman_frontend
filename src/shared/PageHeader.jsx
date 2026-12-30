import LoadingState from "./LoadingState";
import { PAGE_DESCRIPTION_CLASS, PAGE_TITLE_CLASS } from "../utils/uiStyles";

export default function PageHeader({
  title,
  description,
  actions,
  icon: Icon,
  loading = false,
  className = "",
  titleClassName = PAGE_TITLE_CLASS,
  spacing = "normal",
}) {
  const spacingClass = spacing === "none" ? "" : spacing === "compact" ? "mb-3" : "mb-4";

  return (
    <div className={`${spacingClass} flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div className="flex min-w-0 items-start gap-2.5">
        {loading && <LoadingState />}
        {Icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-red-50 text-tide">
            <Icon size={18} aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 self-center">
          <h1 className={titleClassName}>{title}</h1>
          {description && <p className={PAGE_DESCRIPTION_CLASS}>{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
