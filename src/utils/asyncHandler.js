/**
 * utils/asyncHandler.js - Wrapper for async route handlers
 * 
 * Problem:
 *   Every async controller needs a try-catch block to handle errors.
 *   This leads to repetitive code in every single controller function.
 * 
 * Solution:
 *   This wrapper catches any error thrown by an async function
 *   and passes it to Express's error handling middleware via next().
 * 
 * Usage:
 *   router.get('/records', asyncHandler(async (req, res) => {
 *     const records = await Record.find();
 *     res.json(records);
 *   }));
 * 
 *   If Record.find() throws, the error is automatically caught
 *   and forwarded to the global error handler.
 */

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncHandler;
