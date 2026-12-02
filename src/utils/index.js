/**
 * Global Utilities Index
 * Export all utility functions from this single entry point
 */

// Constants
export {
  DATE_FORMATS,
  DATE_FILTERS,
  PAGINATION_OPTIONS,
  DEFAULT_PAGE_SIZE,
  STATUS_VARIANTS,
  STATUS_DISPLAY,
  VALIDATION,
  NOTIFICATION_TYPES,
  EMPTY_VALUE_DISPLAY,
  EXPORT_FORMATS,
  COLORS,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  INPUT_TYPES,
} from './constants';

// Date Utilities
export {
  formatDate,
  parseDate,
  formatDateTime,
  toISODate,
  getToday,
  getYesterday,
  getStartOfMonth,
  getEndOfMonth,
  getStartOfLastMonth,
  getEndOfLastMonth,
  getDateRange,
  isToday,
  isYesterday,
  isThisMonth,
  daysBetween,
  formatRelativeTime,
} from './dateUtils';

// Format Utilities
export {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatFileSize,
  formatPhoneNumber,
  formatDisplay,
  formatStatus,
  truncateText,
  capitalizeWords,
  formatObject,
  formatHex,
  formatDuration,
  formatTableValue,
} from './formatUtils';

// Validation Utilities
export {
  isValidEmail,
  isValidPhone,
  isValidNumber,
  isValidPercentage,
  validatePassword,
  isValidUrl,
  isRequired,
  isMinLength,
  isMaxLength,
  isMinValue,
  isMaxValue,
  isValidDate,
  isValidDateRange,
  isValidFileSize,
  isValidFileType,
  getValidationMessage,
} from './validationUtils';
