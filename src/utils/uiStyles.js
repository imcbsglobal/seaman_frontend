import { BUTTON_SIZES, BUTTON_VARIANTS } from "./constants";

export const PAGE_WIDTH_CLASS = "w-full";

export const PAGE_TITLE_CLASS = "text-lg font-semibold tracking-tight text-ink";
export const PAGE_DESCRIPTION_CLASS = "mt-0.5 text-sm text-slate-600";

export const FIELD_LABEL_CLASS = "mb-1 block text-sm font-medium text-slate-700";
export const FIELD_CONTROL_CLASS =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-tide focus:ring-2 focus:ring-tide/25 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

export const COMPACT_FIELD_CLASS = `${FIELD_CONTROL_CLASS} !h-8 !px-2 !py-1 !text-xs`;
export const COMPACT_LABEL_CLASS = "text-[11px] font-medium leading-4 text-slate-600";

export const BUTTON_BASE_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed";
export const BUTTON_SIZE_CLASSES = {
  [BUTTON_SIZES.SM]: "min-h-8 px-3 py-1.5 text-xs",
  [BUTTON_SIZES.MD]: "px-4 py-2.5 text-sm",
  [BUTTON_SIZES.LG]: "px-6 py-3 text-base",
};
export const BUTTON_VARIANT_CLASSES = {
  [BUTTON_VARIANTS.PRIMARY]:
    "bg-tide text-white hover:bg-tide-dark focus-visible:outline-tide disabled:opacity-60",
  [BUTTON_VARIANTS.SECONDARY]:
    "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-slate-500 disabled:opacity-60",
  [BUTTON_VARIANTS.DANGER]:
    "bg-tide-dark text-white hover:bg-red-950 focus-visible:outline-tide-dark disabled:opacity-60",
  [BUTTON_VARIANTS.SUCCESS]:
    "bg-green-600 text-white hover:bg-green-700 focus-visible:outline-green-600 disabled:opacity-60",
  [BUTTON_VARIANTS.GHOST]:
    "text-slate-700 hover:bg-slate-100 focus-visible:outline-slate-500 disabled:opacity-60",
};

const buttonClass = (variant, size = BUTTON_SIZES.MD) =>
  `${BUTTON_BASE_CLASS} ${BUTTON_SIZE_CLASSES[size]} ${BUTTON_VARIANT_CLASSES[variant]}`;

export const PRIMARY_BUTTON_CLASS = buttonClass(BUTTON_VARIANTS.PRIMARY);
export const SECONDARY_BUTTON_CLASS = buttonClass(BUTTON_VARIANTS.SECONDARY);
export const DANGER_BUTTON_CLASS = buttonClass(BUTTON_VARIANTS.DANGER);
export const ICON_BUTTON_CLASS =
  "inline-flex size-10 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 hover:text-tide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide disabled:cursor-not-allowed disabled:opacity-60";

export const TABLE_WRAPPER_CLASS = "overflow-x-auto rounded-md border border-slate-200 bg-white";
export const TABLE_CLASS = "w-full text-left text-sm";
export const TABLE_HEAD_CLASS = "border-b border-slate-200 bg-slate-100";
export const TABLE_HEADER_CELL_CLASS = "px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-700";
export const TABLE_ROW_CLASS =
  "border-b border-slate-100 transition-colors hover:bg-red-50/60 last:border-b-0";
export const TABLE_CELL_CLASS = "px-4 py-2.5 text-slate-700";
