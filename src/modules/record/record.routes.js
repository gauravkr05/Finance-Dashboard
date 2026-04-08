/**
 * modules/record/record.routes.js - Financial Record Route Definitions
 * 
 * Middleware chain for each route:
 *   GET routes:    auth -> controller (all authenticated users can read)
 *   POST/PUT/DEL:  auth -> roleGuard(['admin']) -> validate -> controller
 * 
 * Route summary:
 *   GET    /api/records      - List records (filtered, paginated)
 *   GET    /api/records/:id  - Get single record
 *   POST   /api/records      - Create record (admin only)
 *   PUT    /api/records/:id  - Update record (admin only)
 *   DELETE /api/records/:id  - Soft-delete record (admin only)
 */

const express = require('express');
const router = express.Router();

// Middleware
const auth = require('../../middleware/auth');
const roleGuard = require('../../middleware/roleGuard');
const validate = require('../../middleware/validate');

// Validation schemas
const { createRecordSchema, updateRecordSchema } = require('./record.validation');

// Controller functions
const {
  getAllRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
} = require('./record.controller');

// All record routes require authentication
router.use(auth);

// Routes accessible by all authenticated users (viewer, analyst, admin)
router.get('/', getAllRecords);
router.get('/:id', getRecordById);

// Routes restricted to admin only
router.post('/', roleGuard(['admin']), validate(createRecordSchema), createRecord);
router.put('/:id', roleGuard(['admin']), validate(updateRecordSchema), updateRecord);
router.delete('/:id', roleGuard(['admin']), deleteRecord);

module.exports = router;
