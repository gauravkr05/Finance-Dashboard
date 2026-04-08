/**
 * middleware/errorHandler.js - Global Error Handling Middleware
 * 
 * This is the LAST middleware in the Express pipeline.
 * Any error thrown or passed to next(error) ends up here.
 * 
 * It handles:
 * 1. Our custom ApiError instances (with proper status codes)
 * 2. Mongoose validation errors (e.g., required field missing)
 * 3. Mongoose cast errors (e.g., invalid ObjectId format)
 * 4. Mongoose duplicate key errors (e.g., duplicate email)
 * 5. JWT errors (invalid or expired tokens)
 * 6. Unknown errors (generic 500 Internal Server Error)
 * 
 * Why a global error handler?
 * - Centralizes all error formatting in one place
 * - Controllers don't need to worry about error response format
 * - Consistent error structure for the frontend to parse
 * 
 * NOTE: Express identifies error-handling middleware by having
 * exactly 4 parameters: (err, req, res, next)
 */

const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
  let error = {
    statusCode: err.statusCode || 500,
    message: err.message || 'Internal Server Error',
    errors: err.errors || [],
  };

  // Mongoose validation error (e.g., required fields missing)
  // This happens when Mongoose schema validation fails
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    error.statusCode = 400;
    error.message = 'Validation failed';
    error.errors = messages;
  }

  // Mongoose bad ObjectId (e.g., /records/not-a-valid-id)
  if (err.name === 'CastError') {
    error.statusCode = 400;
    error.message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose duplicate key (e.g., email already exists)
  // MongoDB error code 11000 = duplicate key violation
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error.statusCode = 409;
    error.message = `${field} already exists`;
  }

  // JWT invalid token
  if (err.name === 'JsonWebTokenError') {
    error.statusCode = 401;
    error.message = 'Invalid token';
  }

  // JWT expired token
  if (err.name === 'TokenExpiredError') {
    error.statusCode = 401;
    error.message = 'Token has expired, please login again';
  }

  // Log error in development for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('ERROR:', err);
  }

  // Send error response
  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors,
    // Include stack trace only in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
