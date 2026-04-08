/**
 * modules/auth/auth.service.js - Authentication Business Logic
 * 
 * This service handles:
 * 1. Registering new users (with duplicate email check)
 * 2. Logging in users (with credential verification)
 * 3. Generating JWT tokens
 * 
 * Why a separate service?
 * - Controllers handle HTTP (req/res), services handle logic
 * - Services can be reused by other services if needed
 * - Easier to test business logic in isolation
 */

const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const ApiError = require('../../utils/ApiError');

/**
 * Generate a JWT token for a given user ID
 * 
 * The token payload contains only the user's ID.
 * When we verify this token later (in auth middleware),
 * we use this ID to fetch the full user from the database.
 * 
 * @param {string} id - User's MongoDB _id
 * @returns {string} - Signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

/**
 * Register a new user
 * - Checks if email already exists
 * - Creates user (password is auto-hashed by Mongoose pre-save hook)
 * - Returns user data + JWT token
 */
const registerUser = async ({ name, email, password }) => {
  // Check if user with this email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'User with this email already exists');
  }

  // Create new user (role defaults to 'viewer')
  const user = await User.create({ name, email, password });

  // Generate JWT token
  const token = generateToken(user._id);

  // Return user data without password
  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
    token,
  };
};

/**
 * Login an existing user
 * - Finds user by email
 * - Verifies password using bcrypt comparison
 * - Returns user data + JWT token
 */
const loginUser = async ({ email, password }) => {
  // Find user by email, explicitly include password for comparison
  // (password has select: false in schema, so we need +password)
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // Check if account is active
  if (!user.isActive) {
    throw new ApiError(401, 'Your account has been deactivated. Contact admin.');
  }

  // Compare entered password with stored hash
  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // Generate JWT token
  const token = generateToken(user._id);

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
    token,
  };
};

module.exports = { registerUser, loginUser };
