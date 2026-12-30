/**
 * Error Formatter Utility
 * Converts API error responses to user-friendly messages
 */

const ENVELOPE_KEYS = new Set(['detail', 'error', 'message', 'errors', 'non_field_errors']);

function formatFieldName(fieldName) {
  return fieldName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatErrorValue(value, fieldPath = '') {
  if (typeof value === 'string') {
    const message = value.trim();
    return message ? [fieldPath ? `${formatFieldName(fieldPath)}: ${message}` : message] : [];
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return [fieldPath ? `${formatFieldName(fieldPath)}: ${value}` : String(value)];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => formatErrorValue(item, fieldPath));
  }

  if (!value || typeof value !== 'object') {
    return [];
  }

  if (typeof value.msg === 'string' && Array.isArray(value.loc)) {
    const location = value.loc.filter((part) => !['body', 'query', 'path'].includes(part)).join('.');
    const message = location ? `${formatFieldName(location)}: ${value.msg}` : value.msg;
    return [message];
  }

  const entries = Object.entries(value).filter(([key]) => key !== 'code');
  const envelopeEntries = entries.filter(([key]) => ENVELOPE_KEYS.has(key));

  if (envelopeEntries.length) {
    const messages = envelopeEntries.flatMap(([key, nestedValue]) =>
      formatErrorValue(nestedValue, key === 'non_field_errors' ? '' : fieldPath)
    );
    const fieldEntries = entries.filter(([key]) => !ENVELOPE_KEYS.has(key));
    return [
      ...messages,
      ...fieldEntries.flatMap(([key, nestedValue]) =>
        formatErrorValue(nestedValue, fieldPath ? `${fieldPath}.${key}` : key)
      ),
    ];
  }

  return entries.flatMap(([key, nestedValue]) =>
    formatErrorValue(nestedValue, fieldPath ? `${fieldPath}.${key}` : key)
  );
}

/**
 * Format validation errors from an API response, including nested field errors.
 * @param {Object|Array|string} errors
 * @returns {string}
 */
export function formatValidationErrors(errors) {
  const messages = formatErrorValue(errors);
  return messages.length ? [...new Set(messages)].join(' • ') : 'An error occurred';
}

/**
 * Extract the most useful message from an Error or API response.
 * @param {Error|Object|string} error
 * @returns {string}
 */
export function extractErrorMessage(error) {
  if (error instanceof Error) {
    if (error.response !== undefined) {
      const responseMessage = formatValidationErrors(error.response);
      if (responseMessage !== 'An error occurred') return responseMessage;
    }
    return error.message || 'An error occurred';
  }

  if (typeof error === 'string') return error;
  return formatValidationErrors(error);
}
