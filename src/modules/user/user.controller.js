/**
 * modules/user/user.controller.js - User Management HTTP Handlers
 * 
 * All routes here are admin-only (enforced by roleGuard in routes).
 * Controllers extract data from req, call service, send response.
 */

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const userService = require('./user.service');

/**
 * @desc    Get all users (paginated)
 * @route   GET /api/users
 * @access  Admin
 */
const getAllUsers = asyncHandler(async (req, res) => {
  // Extract pagination params from query string, with defaults
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const result = await userService.getAllUsers(page, limit);

  res.status(200).json(new ApiResponse(200, result, 'Users fetched successfully'));
});

/**
 * @desc    Get a single user by ID
 * @route   GET /api/users/:id
 * @access  Admin
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  res.status(200).json(new ApiResponse(200, user, 'User fetched successfully'));
});

/**
 * @desc    Change a user's role
 * @route   PATCH /api/users/:id/role
 * @access  Admin
 */
const changeRole = asyncHandler(async (req, res) => {
  const user = await userService.changeUserRole(
    req.params.id,
    req.body.role,
    req.user._id   // Current admin's ID (to prevent self-role-change)
  );

  res.status(200).json(new ApiResponse(200, user, 'Role updated successfully'));
});

/**
 * @desc    Activate or deactivate a user
 * @route   PATCH /api/users/:id/status
 * @access  Admin
 */
const changeStatus = asyncHandler(async (req, res) => {
  const user = await userService.changeUserStatus(
    req.params.id,
    req.body.isActive,
    req.user._id
  );

  const statusText = user.isActive ? 'activated' : 'deactivated';
  res.status(200).json(new ApiResponse(200, user, `User ${statusText} successfully`));
});

module.exports = { getAllUsers, getUserById, changeRole, changeStatus };
