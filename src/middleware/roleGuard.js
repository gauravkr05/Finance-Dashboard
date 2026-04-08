/**
 * middleware/roleGuard.js - Role-Based Access Control (RBAC) Middleware
 * 
 * This middleware restricts access to specific routes based on user roles.
 * It must be used AFTER the auth middleware (because it needs req.user).
 * 
 * How it works:
 * - It accepts an array of allowed roles
 * - It checks if the current user's role is in that array
 * - If yes, the request proceeds
 * - If no, it returns 403 Forbidden
 * 
 * Usage in routes:
 *   router.post('/records', auth, roleGuard(['admin']), createRecord);
 *   router.get('/trends', auth, roleGuard(['analyst', 'admin']), getTrends);
 * 
 * Why a higher-order function?
 *   roleGuard(['admin']) returns a middleware function.
 *   This pattern lets us pass different roles to different routes
 *   while keeping the middleware reusable.
 */

const ApiError = require('../utils/ApiError');

const roleGuard = (allowedRoles) => {
  return (req, res, next) => {
    // req.user is set by auth middleware
    if (!req.user) {
      throw new ApiError(401, 'Not authorized');
    }

    // Check if user's role is in the allowed list
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        403,
        `Role '${req.user.role}' is not allowed to access this resource`
      );
    }

    next();
  };
};

module.exports = roleGuard;
