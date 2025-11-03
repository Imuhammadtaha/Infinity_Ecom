/**
 * Validates required fields for blog creation and editing.
 * @param {Object} fields - The fields to validate.
 * @param {Array} requiredFields - Array of required field names.
 * @returns {Object|null} Returns an error object if validation fails, otherwise null.
 */
export const validateRequiredFields = (fields, requiredFields) => {
  for (const field of requiredFields) {
    if (!fields[field]) {
      return {
        error: `${field.charAt(0).toUpperCase() + field.slice(1)} is missing`,
      };
    }
  }
  return null;
};
