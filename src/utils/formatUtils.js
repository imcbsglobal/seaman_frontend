/**
 * Data Formatting Utilities
 * Consistent formatting across the application
 */

import { EMPTY_VALUE_DISPLAY } from './constants';

/**
 * Format currency with symbol
 * Supports all currencies from Financial Year API country-wise settings.
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (USD, INR, EUR, etc.)
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted currency
 */
export function formatCurrency(amount, currency = 'INR', decimals = 2) {
  if (amount === null || amount === undefined || amount === '') return EMPTY_VALUE_DISPLAY;
  
  const num = Number(amount);
  if (Number.isNaN(num)) return String(amount);
  
  // Complete currency symbol mapping from Financial Year API
  // These are synced from central server's country-wise settings
  const currencySymbols = {
    // Asia-Pacific
    INR: '₹',  // India
    USD: '$',  // United States
    AUD: 'A$', // Australia
    SGD: 'S$', // Singapore
    HKD: 'HK$', // Hong Kong
    JPY: '¥',  // Japan
    CNY: '¥',  // China
    
    // Europe
    EUR: '€',  // Europe
    GBP: '£',  // United Kingdom
    
    // Americas
    CAD: 'C$', // Canada
    
    // Middle East & Africa
    AED: 'د.إ', // UAE Dirham
    SAR: '﷼',   // Saudi Riyal
    ZAR: 'R',   // South African Rand
    
    // Additional
    THB: '฿',  // Thai Baht
    MYR: 'RM', // Malaysian Ringgit
    PHP: '₱',  // Philippine Peso
    IDR: 'Rp', // Indonesian Rupiah
    PKR: '₨',  // Pakistani Rupee
    BDT: '৳',  // Bangladeshi Taka
    KRW: '₩',  // South Korean Won
    TWD: 'NT$', // Taiwan Dollar
    VND: '₫',  // Vietnamese Dong
    NZD: 'NZ$', // New Zealand Dollar
  };
  
  const symbol = currencySymbols[currency] || currency;
  const formatted = num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  return `${symbol}${formatted}`;
}

/**
 * Format number with comma separators
 * @param {number} num - Number to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number
 */
export function formatNumber(num, decimals = 2) {
  if (num === null || num === undefined || num === '') return EMPTY_VALUE_DISPLAY;
  
  const n = Number(num);
  if (Number.isNaN(n)) return String(num);
  
  if (decimals === 0) return n.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  return n.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Format percentage
 * @param {number} value - Value to format (0-100)
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted percentage
 */
export function formatPercentage(value, decimals = 2) {
  if (value === null || value === undefined || value === '') return EMPTY_VALUE_DISPLAY;
  
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  
  return `${num.toFixed(decimals)}%`;
}

/**
 * Format file size
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted file size
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
}

/**
 * Format phone number
 * @param {string} phone - Phone number to format
 * @returns {string} Formatted phone number
 */
export function formatPhoneNumber(phone) {
  if (!phone) return EMPTY_VALUE_DISPLAY;
  
  const digits = phone.replace(/\D/g, '');
  
  if (digits.length === 10) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  if (digits.length === 11 && digits[0] === '1') return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  
  return phone;
}

/**
 * Format display text - handles boolean, null, empty values
 * @param {any} value - Value to format
 * @returns {string} Formatted display text
 */
export function formatDisplay(value) {
  if (value === null || value === undefined || value === '') return EMPTY_VALUE_DISPLAY;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  
  return String(value);
}

/**
 * Format status badge text
 * @param {string} status - Status value
 * @returns {string} Formatted status text
 */
export function formatStatus(status) {
  if (!status) return EMPTY_VALUE_DISPLAY;
  
  return status
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 50) {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Capitalize first letter of each word
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export function capitalizeWords(str) {
  if (!str) return '';
  return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
}

/**
 * Format object as readable text
 * @param {Object} obj - Object to format
 * @returns {string} Readable text
 */
export function formatObject(obj) {
  if (!obj || typeof obj !== 'object') return EMPTY_VALUE_DISPLAY;
  
  return Object.entries(obj)
    .map(([key, value]) => `${capitalizeWords(key)}: ${formatDisplay(value)}`)
    .join(', ');
}

/**
 * Format bytes as hex string
 * @param {Uint8Array} bytes - Bytes to format
 * @returns {string} Hex string
 */
export function formatHex(bytes) {
  if (!bytes) return '';
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Format duration in milliseconds to readable string
 * @param {number} ms - Duration in milliseconds
 * @returns {string} Readable duration
 */
export function formatDuration(ms) {
  if (!ms || ms < 0) return '0s';
  
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

/**
 * Format table row value - main formatter used in tables
 * @param {any} value - Value to format
 * @returns {string} Formatted value
 */
export function formatTableValue(value) {
  return formatDisplay(value);
}
