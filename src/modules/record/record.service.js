/**
 * modules/record/record.service.js - Financial Record Business Logic
 * 
 * Handles all business rules for financial records:
 * - Creating records (attaches the creator's user ID)
 * - Fetching records with filters
 * - Updating records (with existence check)
 * - Soft-deleting records (with existence check)
 */

const recordRepository = require('./record.repository');
const ApiError = require('../../utils/ApiError');

/**
 * Get all records with filters and pagination
 * Query params are passed directly from the controller
 */
const getAllRecords = async (queryParams) => {
  return await recordRepository.findAll(queryParams);
};

/**
 * Get a single record by ID
 * Throws 404 if record doesn't exist or is soft-deleted
 */
const getRecordById = async (id) => {
  const record = await recordRepository.findById(id);

  if (!record) {
    throw new ApiError(404, 'Record not found');
  }

  return record;
};

/**
 * Create a new financial record
 * Attaches the authenticated user's ID as the creator
 * 
 * @param {Object} data - Validated record data from req.body
 * @param {string} userId - ID of the authenticated user (from req.user)
 */
const createRecord = async (data, userId) => {
  const recordData = {
    ...data,
    createdBy: userId,
  };

  return await recordRepository.create(recordData);
};

/**
 * Update an existing record
 * Only updates the fields that are provided in the request body
 */
const updateRecord = async (id, data) => {
  const record = await recordRepository.update(id, data);

  if (!record) {
    throw new ApiError(404, 'Record not found');
  }

  return record;
};

/**
 * Soft delete a record
 * Sets isDeleted: true instead of removing from database
 */
const deleteRecord = async (id) => {
  const record = await recordRepository.softDelete(id);

  if (!record) {
    throw new ApiError(404, 'Record not found');
  }

  return record;
};

module.exports = {
  getAllRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
};
