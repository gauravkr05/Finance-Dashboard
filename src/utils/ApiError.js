/**
 * utils/ApiError.js - Custom error class for API errors
 * 
 * Why a custom error class?
 * - JavaScript's built-in Error only has a message
 * - We need HTTP status codes (400, 401, 403, 404, etc.)
 * - We want a consistent error format across the entire API
 * 
 * Usage:
 *   throw new ApiError(404, 'Record not found');
 *   throw new ApiError(400, 'Invalid input', ['amount is required', 'type is required']);
 * 
 * The global error handler (errorHandler middleware) catches these
 * and sends a properly formatted JSON response.
 */

class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;         // Array of specific field errors
    this.success = false;

    // This ensures the error name matches our class name in stack traces
    this.name = this.constructor.name;
  }
}

module.exports = ApiError;
