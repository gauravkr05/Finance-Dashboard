/**
 * modules/record/record.repository.js - Record Data Access Layer
 * 
 * All database queries for financial records live here.
 * Handles filtering, pagination, sorting, and CRUD operations.
 * 
 * Key design decisions:
 * - All queries automatically exclude soft-deleted records (isDeleted: false)
 * - Delete operation sets isDeleted: true (soft delete, not permanent)
 * - Filtering supports: type, category, date range
 * - Sorting supports any field with ascending/descending order
 */

const Record = require('../../models/Record');

/**
 * Find records with filtering, pagination, and sorting
 * 
 * @param {Object} options
 * @param {string} options.type - Filter by 'income' or 'expense'
 * @param {string} options.category - Filter by category name
 * @param {string} options.startDate - Filter records from this date
 * @param {string} options.endDate - Filter records up to this date
 * @param {number} options.page - Page number (default: 1)
 * @param {number} options.limit - Records per page (default: 10)
 * @param {string} options.sortBy - Field to sort by (default: 'date')
 * @param {string} options.order - 'asc' or 'desc' (default: 'desc')
 */
const findAll = async ({ type, category, startDate, endDate, page = 1, limit = 10, sortBy = 'date', order = 'desc' }) => {
  // Build filter object dynamically
  // Only add conditions for filters that were actually provided
  const filter = { isDeleted: false };

  if (type) {
    filter.type = type;
  }

  if (category) {
    // Case-insensitive partial match for category
    filter.category = { $regex: category, $options: 'i' };
  }

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  // Build sort object: { date: -1 } for descending, { date: 1 } for ascending
  const sortOrder = order === 'asc' ? 1 : -1;
  const sort = { [sortBy]: sortOrder };

  const skip = (page - 1) * limit;

  // Run count and find in parallel for better performance
  const [records, total] = await Promise.all([
    Record.find(filter)
      .populate('createdBy', 'name email') // Include creator's name and email
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Record.countDocuments(filter),
  ]);

  return {
    records,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

/**
 * Find a single record by ID (excluding soft-deleted)
 */
const findById = async (id) => {
  return await Record.findOne({ _id: id, isDeleted: false })
    .populate('createdBy', 'name email');
};

/**
 * Create a new record
 */
const create = async (data) => {
  const record = await Record.create(data);
  // Populate creator info before returning
  return await record.populate('createdBy', 'name email');
};

/**
 * Update a record
 */
const update = async (id, data) => {
  return await Record.findOneAndUpdate(
    { _id: id, isDeleted: false },
    data,
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');
};

/**
 * Soft delete a record (set isDeleted to true)
 * The record stays in the database but is excluded from all queries
 */
const softDelete = async (id) => {
  return await Record.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true },
    { new: true }
  );
};

module.exports = { findAll, findById, create, update, softDelete };
