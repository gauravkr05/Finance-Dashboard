/**
 * utils/ApiResponse.js - Standardized success response format
 * 
 * Why?
 * - Every API should return responses in a consistent format
 * - Frontend developers can always expect the same structure:
 *   { success: true, message: '...', data: {...} }
 * 
 * Usage:
 *   res.status(200).json(new ApiResponse(200, data, 'Records fetched'));
 *   res.status(201).json(new ApiResponse(201, newRecord, 'Record created'));
 */

class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
  }
}

module.exports = ApiResponse;
