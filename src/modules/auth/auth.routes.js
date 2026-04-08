/**
 * modules/auth/auth.routes.js - Auth Route Definitions
 * 
 * Maps HTTP methods + paths to controller functions.
 * Applies middleware in the correct order:
 *   validate -> controller (for public routes)
 *   auth -> controller (for protected routes)
 * 
 * Route summary:
 *   POST /api/auth/register  - Public  - Register new user
 *   POST /api/auth/login     - Public  - Login and get token
 *   GET  /api/auth/me        - Private - Get current user profile
 */

const express = require('express');
const router = express.Router();

// Middleware
const auth = require('../../middleware/auth');
const validate = require('../../middleware/validate');

// Validation schemas
const { registerSchema, loginSchema } = require('./auth.validation');

// Controller functions
const { register, login, getMe } = require('./auth.controller');

// Public routes (no auth needed)
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);

// Protected route (requires valid JWT)
router.get('/me', auth, getMe);

module.exports = router;
