/**
 * modules/auth/auth.controller.js - Auth HTTP Handlers
 * 
 * Controllers are thin. They:
 * 1. Extract data from the request (req.body, req.params, req.query)
 * 2. Call the appropriate service function
 * 3. Send the response
 * 
 * All business logic lives in auth.service.js, not here.
 */

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const authService = require('./auth.service');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const result = await authService.registerUser({ name, email, password });

  res.status(201).json(new ApiResponse(201, result, 'User registered successfully'));
});

/**
 * @desc    Login user and get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.loginUser({ email, password });

  res.status(200).json(new ApiResponse(200, result, 'Login successful'));
});

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private (any authenticated user)
 */
const getMe = asyncHandler(async (req, res) => {
  // req.user is set by the auth middleware after token verification
  res.status(200).json(new ApiResponse(200, req.user, 'User profile fetched'));
});

module.exports = { register, login, getMe };
