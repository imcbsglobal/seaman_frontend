/**
 * Date Utility Functions
 * All dates formatted as DD-MM-YYYY globally
 */

/**
 * Format date to DD-MM-YYYY
 * @param {string|Date} date - ISO string or Date object
 * @returns {string} Formatted date as DD-MM-YYYY
 */
export function formatDate(date) {
  if (!date) return '';
  
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  
  return `${day}-${month}-${year}`;
}

/**
 * Parse DD-MM-YYYY date string to Date object
 * @param {string} dateStr - Date in DD-MM-YYYY format
 * @returns {Date|null} Date object or null if invalid
 */
export function parseDate(dateStr) {
  if (!dateStr) return null;
  
  const parts = dateStr.split('-');
  if (parts.length !== 3) return null;
  
  const [day, month, year] = parts.map(Number);
  const date = new Date(year, month - 1, day);
  
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

/**
 * Format date with time (DD-MM-YYYY HH:mm)
 * @param {string|Date} date - ISO string or Date object
 * @returns {string} Formatted date as DD-MM-YYYY HH:mm
 */
export function formatDateTime(date) {
  if (!date) return '';
  
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  
  return `${day}-${month}-${year} ${hours}:${minutes}`;
}

/**
 * Convert to ISO format (YYYY-MM-DD) for API
 * @param {string|Date} date - Date string or Date object
 * @returns {string} ISO format YYYY-MM-DD
 */
export function toISODate(date) {
  if (!date) return '';
  
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  
  return d.toISOString().split('T')[0];
}

/**
 * Get today's date as DD-MM-YYYY
 * @returns {string} Today's date
 */
export function getToday() {
  return formatDate(new Date());
}

/**
 * Get yesterday's date as DD-MM-YYYY
 * @returns {string} Yesterday's date
 */
export function getYesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDate(d);
}

/**
 * Get start of this month
 * @returns {string} First day of current month
 */
export function getStartOfMonth() {
  const d = new Date();
  d.setDate(1);
  return formatDate(d);
}

/**
 * Get end of this month
 * @returns {string} Last day of current month
 */
export function getEndOfMonth() {
  const d = new Date();
  d.setMonth(d.getMonth() + 1, 0);
  return formatDate(d);
}

/**
 * Get start of last month
 * @returns {string} First day of last month
 */
export function getStartOfLastMonth() {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return formatDate(d);
}

/**
 * Get end of last month
 * @returns {string} Last day of last month
 */
export function getEndOfLastMonth() {
  const d = new Date();
  d.setDate(0);
  return formatDate(d);
}

/**
 * Get date range for preset filters
 * @param {string} preset - today, yesterday, this_month, last_month
 * @returns {Object} {startDate, endDate} as DD-MM-YYYY
 */
export function getDateRange(preset) {
  switch (preset) {
    case 'today':
      return { startDate: getToday(), endDate: getToday() };
    case 'yesterday':
      return { startDate: getYesterday(), endDate: getYesterday() };
    case 'this_month':
      return { startDate: getStartOfMonth(), endDate: getEndOfMonth() };
    case 'last_month':
      return { startDate: getStartOfLastMonth(), endDate: getEndOfLastMonth() };
    default:
      return { startDate: '', endDate: '' };
  }
}

/**
 * Check if date is today
 * @param {string|Date} date - Date to check
 * @returns {boolean}
 */
export function isToday(date) {
  return formatDate(date) === getToday();
}

/**
 * Check if date is yesterday
 * @param {string|Date} date - Date to check
 * @returns {boolean}
 */
export function isYesterday(date) {
  return formatDate(date) === getYesterday();
}

/**
 * Check if date is in current month
 * @param {string|Date} date - Date to check
 * @returns {boolean}
 */
export function isThisMonth(date) {
  const d = new Date(date);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

/**
 * Calculate days between two dates
 * @param {string|Date} start - Start date
 * @param {string|Date} end - End date
 * @returns {number} Number of days
 */
export function daysBetween(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((endDate - startDate) / msPerDay);
}

/**
 * Format relative time (e.g., "2h ago")
 * @param {string|Date} date - Date to format
 * @returns {string} Relative time string
 */
export function formatRelativeTime(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  
  const now = new Date();
  const diff = now - d;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return formatDate(d);
}
