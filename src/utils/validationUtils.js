/**
 * Form Validation Utilities
 */

import { VALIDATION } from './constants';

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
export function isValidEmail(email) {
  if (!email) return false;
  return VALIDATION.EMAIL_REGEX.test(email);
}

/**
 * Validate phone number format
 * @param {string} phone - Phone number to validate
 * @returns {boolean} Is valid phone number
 */
export function isValidPhone(phone) {
  if (!phone) return false;
  return VALIDATION.PHONE_REGEX.test(phone);
}

/**
 * Validate numeric format
 * @param {string|number} value - Value to validate
 * @returns {boolean} Is valid number
 */
export function isValidNumber(value) {
  if (value === null || value === undefined || value === '') return false;
  return VALIDATION.NUMERIC_REGEX.test(String(value));
}

/**
 * Validate percentage format (0-100)
 * @param {string|number} value - Value to validate
 * @returns {boolean} Is valid percentage
 */
export function isValidPercentage(value) {
  if (value === null || value === undefined || value === '') return false;
  return VALIDATION.PERCENTAGE_REGEX.test(String(value));
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} {valid: boolean, strength: 'weak'|'medium'|'strong', messages: string[]}
 */
export function validatePassword(password) {
  const messages = [];
  let strength = 'weak';
  
  if (!password) {
    return { valid: false, strength, messages: ['Password is required'] };
  }
  
  if (password.length < VALIDATION.MIN_PASSWORD_LENGTH) {
    messages.push(`Password must be at least ${VALIDATION.MIN_PASSWORD_LENGTH} characters`);
  }
  
  if (!/[a-z]/.test(password)) {
    messages.push('Password must contain lowercase letters');
  }
  
  if (!/[A-Z]/.test(password)) {
    messages.push('Password must contain uppercase letters');
  }
  
  if (!/\d/.test(password)) {
    messages.push('Password must contain numbers');
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    messages.push('Password must contain special characters (!@#$%^&*)');
  }
  
  if (messages.length === 0) {
    strength = 'strong';
  } else if (messages.length <= 2) {
    strength = 'medium';
  }
  
  return {
    valid: messages.length === 0,
    strength,
    messages,
  };
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} Is valid URL
 */
export function isValidUrl(url) {
  if (!url) return false;
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate required field
 * @param {any} value - Value to validate
 * @returns {boolean} Is not empty
 */
export function isRequired(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * Validate minimum length
 * @param {string} value - Value to validate
 * @param {number} length - Minimum length
 * @returns {boolean} Meets minimum length
 */
export function isMinLength(value, length) {
  return value && value.length >= length;
}

/**
 * Validate maximum length
 * @param {string} value - Value to validate
 * @param {number} length - Maximum length
 * @returns {boolean} Meets maximum length
 */
export function isMaxLength(value, length) {
  return !value || value.length <= length;
}

/**
 * Validate minimum value
 * @param {number} value - Value to validate
 * @param {number} min - Minimum value
 * @returns {boolean} Is greater than or equal to min
 */
export function isMinValue(value, min) {
  return value !== null && value !== undefined && Number(value) >= min;
}

/**
 * Validate maximum value
 * @param {number} value - Value to validate
 * @param {number} max - Maximum value
 * @returns {boolean} Is less than or equal to max
 */
export function isMaxValue(value, max) {
  return value === null || value === undefined || Number(value) <= max;
}

/**
 * Validate date format
 * @param {string} dateStr - Date string in DD-MM-YYYY format
 * @returns {boolean} Is valid date
 */
export function isValidDate(dateStr) {
  if (!dateStr) return false;
  
  const parts = dateStr.split('-');
  if (parts.length !== 3) return false;
  
  const [day, month, year] = parts.map(Number);
  
  // Check valid ranges
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  
  // Check if actual date
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
}

/**
 * Validate date range
 * @param {string} startDate - Start date in DD-MM-YYYY format
 * @param {string} endDate - End date in DD-MM-YYYY format
 * @returns {boolean} Is valid range (start <= end)
 */
export function isValidDateRange(startDate, endDate) {
  if (!startDate || !endDate) return false;
  
  const [sd, sm, sy] = startDate.split('-').map(Number);
  const [ed, em, ey] = endDate.split('-').map(Number);
  
  const start = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  
  return start <= end;
}

/**
 * Validate file size
 * @param {number} bytes - File size in bytes
 * @param {number} maxBytes - Maximum size in bytes
 * @returns {boolean} Is within size limit
 */
export function isValidFileSize(bytes, maxBytes = 5 * 1024 * 1024) { // 5MB default
  return bytes > 0 && bytes <= maxBytes;
}

/**
 * Validate file type
 * @param {string} fileName - File name
 * @param {string[]} allowedExtensions - Allowed file extensions (e.g., ['csv', 'xlsx', 'pdf'])
 * @returns {boolean} Is allowed file type
 */
export function isValidFileType(fileName, allowedExtensions = []) {
  if (!fileName || allowedExtensions.length === 0) return true;
  
  const ext = fileName.split('.').pop()?.toLowerCase();
  return allowedExtensions.includes(ext);
}

/**
 * Get validation error message
 * @param {string} fieldName - Field name
 * @param {string} rule - Validation rule (required, email, minLength, maxLength, etc.)
 * @param {any} params - Additional parameters (e.g., length for minLength)
 * @returns {string} Error message
 */
export function getValidationMessage(fieldName, rule, params = {}) {
  const messages = {
    required: `${fieldName} is required`,
    email: `${fieldName} must be a valid email address`,
    phone: `${fieldName} must be a valid phone number`,
    number: `${fieldName} must be a valid number`,
    percentage: `${fieldName} must be a percentage between 0-100`,
    url: `${fieldName} must be a valid URL`,
    minLength: `${fieldName} must be at least ${params.length} characters`,
    maxLength: `${fieldName} must be no more than ${params.length} characters`,
    minValue: `${fieldName} must be at least ${params.value}`,
    maxValue: `${fieldName} must be no more than ${params.value}`,
    date: `${fieldName} must be a valid date in DD-MM-YYYY format`,
    dateRange: `Start date must be before end date`,
    password: `Password is too weak`,
    match: `${fieldName} values do not match`,
    custom: params.message || 'Validation failed',
  };
  
  return messages[rule] || 'Validation failed';
}
