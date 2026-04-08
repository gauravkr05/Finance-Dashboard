/**
 * modules/user/user.repository.js - User Data Access Layer
 * 
 * The repository pattern separates database queries from business logic.
 * 
 * Why use a repository?
 * - If you switch databases (e.g., MongoDB to PostgreSQL), you only change this file
 * - Services don't know or care how data is stored
 * - Queries are centralized and reusable
 * - Easier to test services by mocking the repository
 * 
 * Every function here directly interacts with Mongoose.
 */

const User = require('../../models/User');

/**
 * Find all users with pagination
 * @param {Object} filter - MongoDB query filter (e.g., { isActive: true })
 * @param {number} page - Current page number
 * @param {number} limit - Records per page
 * @returns {Object} - { users, total, page, totalPages }
 */
const findAll = async (filter = {}, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  // Run count and find in parallel for better performance
  const [users, total] = await Promise.all([
    User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  return {
    users,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

/**
 * Find a single user by ID
 */
const findById = async (id) => {
  return await User.findById(id);
};

/**
 * Update a user's role
 */
const updateRole = async (id, role) => {
  return await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true } // new: true returns the updated document
  );
};

/**
 * Update a user's active status
 */
const updateStatus = async (id, isActive) => {
  return await User.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  );
};

module.exports = { findAll, findById, updateRole, updateStatus };
