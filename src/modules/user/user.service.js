/**
 * modules/user/user.service.js - User Management Business Logic
 * 
 * This service handles admin-level operations on user accounts:
 * - Listing all users (with pagination)
 * - Getting a single user's details
 * - Changing a user's role (viewer/analyst/admin)
 * - Activating or deactivating a user account
 * 
 * All these operations are restricted to admin users via roleGuard middleware.
 */

const userRepository = require('./user.repository');
const ApiError = require('../../utils/ApiError');

/**
 * Get all users with pagination
 * @param {number} page - Page number from query params
 * @param {number} limit - Records per page from query params
 */
const getAllUsers = async (page, limit) => {
  return await userRepository.findAll({}, page, limit);
};

/**
 * Get a single user by ID
 * Throws 404 if user doesn't exist
 */
const getUserById = async (id) => {
  const user = await userRepository.findById(id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

/**
 * Change a user's role
 * Business rules:
 * - User must exist
 * - Admin cannot change their own role (prevents locking yourself out)
 */
const changeUserRole = async (userId, newRole, currentUserId) => {
  // Prevent admin from changing their own role
  if (userId === currentUserId.toString()) {
    throw new ApiError(400, 'You cannot change your own role');
  }

  const user = await userRepository.updateRole(userId, newRole);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

/**
 * Activate or deactivate a user account
 * Business rules:
 * - User must exist
 * - Admin cannot deactivate their own account
 */
const changeUserStatus = async (userId, isActive, currentUserId) => {
  // Prevent admin from deactivating themselves
  if (userId === currentUserId.toString()) {
    throw new ApiError(400, 'You cannot change your own status');
  }

  const user = await userRepository.updateStatus(userId, isActive);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

module.exports = { getAllUsers, getUserById, changeUserRole, changeUserStatus };
