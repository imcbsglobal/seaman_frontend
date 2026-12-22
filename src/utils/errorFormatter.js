/**
 * Error Formatter Utility
 * Converts API error responses to user-friendly messages
 * Handles DRF validation errors with field-specific messages
 */

/**
 * Format validation errors from DRF API
 * @param {Object} errors - Error object from API (can be nested)
 * @returns {string} Formatted error message with field names
 */
export function formatValidationErrors(errors) {
  if (!errors || typeof errors !== 'object') {
    return 'An error occurred';
  }

  const messages = [];

  // Handle different error structures
  if (Array.isArray(errors)) {
    // Simple array of error strings
    return errors.join(', ');
  }

  // Handle object with field errors
  for (const [field, fieldErrors] of Object.entries(errors)) {
    const fieldName = formatFieldName(field);
    
    if (Array.isArray(fieldErrors)) {
      fieldErrors.forEach(err => {
        const errorMsg = typeof err === 'string' ? err : err.message || 'Invalid value';
        messages.push(`${fieldName}: ${errorMsg}`);
      });
    } else if (typeof fieldErrors === 'object' && fieldErrors.message) {
      messages.push(`${fieldName}: ${fieldErrors.message}`);
    } else if (typeof fieldErrors === 'string') {
      messages.push(`${fieldName}: ${fieldErrors}`);
    }
  }

  return messages.length > 0 
    ? messages.join(' • ') 
    : 'An error occurred';
}

/**
 * Convert snake_case or camelCase field names to readable format
 * @param {string} fieldName - Field name from API
 * @returns {string} Readable field name
 */
function formatFieldName(fieldName) {
  // Convert snake_case to Title Case
  return fieldName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Extract the main error message from API response
 * Handles both validation errors (422) and other errors
 * @param {Error|Object} error - Error object or error response from API
 * @returns {string} Error message to display
 */
export function extractErrorMessage(error) {
  if (!error) {
    return 'An error occurred';
  }

  // Handle Error objects with message property
  if (error instanceof Error) {
    // Check if the error has response data attached (from api.js)
    if (error.response) {
      const formatted = formatErrorObject(error.response);
      if (formatted && formatted !== 'An error occurred') {
        return formatted;
      }
    }
    // Fall back to error message
    return error.message || 'An error occurred';
  }

  // Handle error response objects
  return formatErrorObject(error);
}

function formatErrorObject(errorResponse) {
  if (!errorResponse || typeof errorResponse !== 'object') {
    return typeof errorResponse === 'string' ? errorResponse : 'An error occurred';
  }

  // Handle the detail field first
  if (errorResponse.detail) {
    if (typeof errorResponse.detail === 'string') {
      return errorResponse.detail;
    }
    // If detail is an object with error info
    if (typeof errorResponse.detail === 'object') {
      return formatValidationErrors(errorResponse.detail);
    }
  }

  // Handle direct field errors (from DRF validation)
  // Check if this looks like a field error response
  const isFieldErrors = Object.entries(errorResponse).some(([key, value]) => {
    return !['non_field_errors', 'detail'].includes(key) && 
           (Array.isArray(value) || typeof value === 'object');
  });

  if (isFieldErrors) {
    return formatValidationErrors(errorResponse);
  }

  // Handle error responses with 'non_field_errors'
  if (errorResponse.non_field_errors) {
    if (Array.isArray(errorResponse.non_field_errors)) {
      return errorResponse.non_field_errors.join(' • ');
    }
    return errorResponse.non_field_errors.toString();
  }

  // Fallback to string representation
  return typeof errorResponse === 'string' 
    ? errorResponse 
    : 'An error occurred';
}
