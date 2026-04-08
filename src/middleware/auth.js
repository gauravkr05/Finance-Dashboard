/**
 * middleware/auth.js - JWT Authentication Middleware
 * 
 * This middleware protects routes that require a logged-in user.
 * 
 * How it works:
 * 1. Client sends a request with header: Authorization: Bearer <token>
 * 2. We extract the token from the header
 * 3. We verify the token using jsonwebtoken
 * 4. If valid, we fetch the user from DB and attach it to req.user
 * 5. If invalid/expired/missing, we return 401 Unauthorized
 * 
 * After this middleware runs, all downstream handlers can access
 * the current user via req.user
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const auth = asyncHandler(async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Extract token: "Bearer eyJhbGciOi..." -> "eyJhbGciOi..."
    token = req.headers.authorization.split(' ')[1];
  }

  // No token found
  if (!token) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }

  // Verify the token
  // jwt.verify() will throw an error if token is invalid or expired
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Find the user from the token's payload (we stored user id when creating token)
  // We don't select password here since it's excluded by default
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new ApiError(401, 'User belonging to this token no longer exists');
  }

  // Check if user account is active
  if (!user.isActive) {
    throw new ApiError(401, 'Your account has been deactivated. Contact admin.');
  }

  // Attach user to the request object for downstream handlers
  req.user = user;
  next();
});

module.exports = auth;
