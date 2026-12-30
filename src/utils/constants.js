/**
 * Global Constants and Configuration
 */

// Date and Time Formats
export const DATE_FORMATS = {
  DISPLAY: 'DD-MM-YYYY', // User display format
  ISO: 'YYYY-MM-DD', // ISO format for API
  DISPLAY_WITH_TIME: 'DD-MM-YYYY HH:mm',
  MONTH_YEAR: 'MMM YYYY',
};

// Date Filter Presets
export const DATE_FILTERS = {
  TODAY: 'today',
  YESTERDAY: 'yesterday',
  THIS_MONTH: 'this_month',
  LAST_MONTH: 'last_month',
  CUSTOM: 'custom',
};

// Pagination Options
export const PAGINATION_OPTIONS = [10, 25, 50, 100];
export const DEFAULT_PAGE_SIZE = 10;

// Status Badge Variants
export const STATUS_VARIANTS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Status to Display Mapping
export const STATUS_DISPLAY = {
  active: { label: 'Active', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
  inactive: { label: 'Inactive', color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' },
  pending: { label: 'Pending', color: 'text-yellow-700', bg: 'bg-yellow-100', border: 'border-yellow-300' },
  closed: { label: 'Closed', color: 'text-green-700', bg: 'bg-green-100', border: 'border-green-300' },
  issued: { label: 'Issued', color: 'text-emerald-700', bg: 'bg-emerald-100', border: 'border-emerald-300' },
  confirmed: { label: 'Confirmed', color: 'text-blue-700', bg: 'bg-blue-100', border: 'border-blue-300' },
  completed: { label: 'Completed', color: 'text-emerald-700', bg: 'bg-emerald-100', border: 'border-emerald-300' },
  cancelled: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-100', border: 'border-red-300' },
  approved: { label: 'Approved', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  rejected: { label: 'Rejected', color: 'text-red-700', bg: 'bg-red-100', border: 'border-red-300' },
  success: { label: 'Success', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
  error: { label: 'Error', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  warning: { label: 'Warning', color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' },
  info: { label: 'Info', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
};

// Form Validation Rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^[\d\s+()-]{7,}$/,
  NUMERIC_REGEX: /^\d+(\.\d{1,2})?$/,
  PERCENTAGE_REGEX: /^(100|[1-9]?[0-9])(\.\d{1,2})?$/,
  MIN_PASSWORD_LENGTH: 8,
};

// Notification Types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Default Empty Value Display
export const EMPTY_VALUE_DISPLAY = '—';

// Export Formats
export const EXPORT_FORMATS = {
  CSV: 'csv',
  EXCEL: 'excel',
  PDF: 'pdf',
};

// Colors (matching Tailwind theme)
export const COLORS = {
  INK: '#1c1917',
  INK_SOFT: '#332322',
  TIDE: '#bd171e',
  TIDE_DARK: '#991219',
  FOAM: '#ffffff',
  BRASS: '#c98627',
};

// Button Sizes
export const BUTTON_SIZES = {
  SM: 'sm',
  MD: 'md',
  LG: 'lg',
};

// Button Variants
export const BUTTON_VARIANTS = {
  PRIMARY: 'primary',
  SECONDARY: 'secondary',
  DANGER: 'danger',
  SUCCESS: 'success',
  GHOST: 'ghost',
};

// Input Types
export const INPUT_TYPES = {
  TEXT: 'text',
  EMAIL: 'email',
  NUMBER: 'number',
  PASSWORD: 'password',
  PHONE: 'tel',
  DATE: 'date',
  TEXTAREA: 'textarea',
  CHECKBOX: 'checkbox',
  RADIO: 'radio',
  FILE: 'file',
};
