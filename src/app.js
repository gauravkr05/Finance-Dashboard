/**
 * src/app.js - Express Application Setup
 * 
 * This file is responsible for:
 * 1. Creating the Express app instance
 * 2. Registering global middleware (CORS, JSON parsing, logging)
 * 3. Mounting all route modules under /api
 * 4. Handling 404 for undefined routes
 * 5. Registering the global error handler
 * 
 * Middleware execution order matters:
 *   Request -> CORS -> JSON Parser -> Logger -> Routes -> Error Handler
 * 
 * We export the app (not start it) so server.js can control startup
 * and tests can import the app without binding to a port.
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { globalLimiter, authLimiter } = require('./middleware/rateLimiter');

// Route modules
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');
const recordRoutes = require('./modules/record/record.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');

// Error handler
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');

const app = express();

// --------------- GLOBAL MIDDLEWARE ---------------

// Enable CORS (Cross-Origin Resource Sharing)
// Allows frontend on a different port/domain to make API calls
app.use(cors());

// Parse JSON request bodies (e.g., POST /api/records with JSON body)
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Rate limiting - prevents abuse and brute-force attacks
app.use(globalLimiter);

// HTTP request logger (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// --------------- HEALTH CHECK ---------------

/**
 * Simple health check endpoint
 * Useful for Docker health checks and monitoring tools
 * Returns 200 if the server is running
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Finance Dashboard API is running',
    timestamp: new Date().toISOString(),
  });
});

// --------------- ROUTE MOUNTING ---------------

/**
 * Each module's routes are mounted under /api/<module>
 * 
 * /api/auth       -> Register, Login, Profile
 * /api/users      -> User management (admin only)
 * /api/records    -> Financial record CRUD
 * /api/dashboard  -> Analytics and summaries
 */
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

// --------------- 404 HANDLER ---------------

/**
 * Catch any request that doesn't match the routes above
 * This must come AFTER all route registrations
 */
app.all('*', (req, res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
});

// --------------- GLOBAL ERROR HANDLER ---------------

/**
 * This must be the LAST middleware registered
 * Express knows this is an error handler because it has 4 parameters
 */
app.use(errorHandler);

module.exports = app;
