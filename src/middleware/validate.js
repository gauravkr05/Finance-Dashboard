/**
 * middleware/validate.js - Request Validation Middleware
 * 
 * This middleware validates incoming request data using Joi schemas.
 * 
 * How it works:
 * - It accepts a Joi schema object
 * - It validates req.body against that schema
 * - If valid, the request proceeds with cleaned data
 * - If invalid, it returns 400 with specific error messages
 * 
 * Usage in routes:
 *   const { createRecordSchema } = require('./record.validation');
 *   router.post('/records', auth, roleGuard(['admin']), validate(createRecordSchema), createRecord);
 * 
 * Why use Joi?
 * - Declarative validation (you describe what valid data looks like)
 * - Detailed error messages out of the box
 * - Strips unknown fields (abortEarly: false shows ALL errors at once)
 */

const ApiError = require('../utils/ApiError');

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,     // Don't stop at the first error, collect all
      stripUnknown: true,     // Remove fields not defined in schema
    });

    if (error) {
      // Extract readable error messages from Joi's error details
      const errorMessages = error.details.map((detail) => detail.message);
      throw new ApiError(400, 'Validation failed', errorMessages);
    }

    // Replace req.body with the validated and cleaned data
    req.body = value;
    next();
  };
};

module.exports = validate;
