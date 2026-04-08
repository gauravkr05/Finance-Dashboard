/**
 * modules/user/user.routes.js - User Management Route Definitions
 * 
 * All routes here require:
 * 1. Authentication (auth middleware - valid JWT)
 * 2. Admin role (roleGuard(['admin']))
 * 
 * Route summary:
 *   GET   /api/users            - List all users (paginated)
 *   GET   /api/users/:id        - Get single user
 *   PATCH /api/users/:id/role   - Change user role
 *   PATCH /api/users/:id/status - Activate/deactivate user
 */

const express = require('express');
const router = express.Router();

// Middleware
const auth = require('../../middleware/auth');
const roleGuard = require('../../middleware/roleGuard');
const validate = require('../../middleware/validate');

// Validation schemas
const { updateRoleSchema, updateStatusSchema } = require('./user.validation');

// Controller functions
const { getAllUsers, getUserById, changeRole, changeStatus } = require('./user.controller');

// All user management routes require auth + admin role
router.use(auth, roleGuard(['admin']));

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.patch('/:id/role', validate(updateRoleSchema), changeRole);
router.patch('/:id/status', validate(updateStatusSchema), changeStatus);

module.exports = router;
