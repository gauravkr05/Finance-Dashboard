/**
 * modules/record/record.controller.js - Financial Record HTTP Handlers
 * 
 * Handles HTTP request/response for all record endpoints.
 * Each function extracts data from req, calls the service, sends response.
 */

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const recordService = require('./record.service');

/**
 * @desc    Get all records (filtered, paginated, sorted)
 * @route   GET /api/records
 * @access  Private (all roles)
 * @query   type, category, startDate, endDate, page, limit, sortBy, order
 */
const getAllRecords = asyncHandler(async (req, res) => {
  // Extract all query parameters with defaults
  const queryParams = {
    type: req.query.type,
    category: req.query.category,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 10,
    sortBy: req.query.sortBy || 'date',
    order: req.query.order || 'desc',
  };

  const result = await recordService.getAllRecords(queryParams);

  res.status(200).json(new ApiResponse(200, result, 'Records fetched successfully'));
});

/**
 * @desc    Get a single record by ID
 * @route   GET /api/records/:id
 * @access  Private (all roles)
 */
const getRecordById = asyncHandler(async (req, res) => {
  const record = await recordService.getRecordById(req.params.id);

  res.status(200).json(new ApiResponse(200, record, 'Record fetched successfully'));
});

/**
 * @desc    Create a new financial record
 * @route   POST /api/records
 * @access  Private (admin only)
 */
const createRecord = asyncHandler(async (req, res) => {
  // req.body is already validated by validate middleware
  // req.user._id comes from auth middleware
  const record = await recordService.createRecord(req.body, req.user._id);

  res.status(201).json(new ApiResponse(201, record, 'Record created successfully'));
});

/**
 * @desc    Update a financial record
 * @route   PUT /api/records/:id
 * @access  Private (admin only)
 */
const updateRecord = asyncHandler(async (req, res) => {
  const record = await recordService.updateRecord(req.params.id, req.body);

  res.status(200).json(new ApiResponse(200, record, 'Record updated successfully'));
});

/**
 * @desc    Soft delete a financial record
 * @route   DELETE /api/records/:id
 * @access  Private (admin only)
 */
const deleteRecord = asyncHandler(async (req, res) => {
  await recordService.deleteRecord(req.params.id);

  res.status(200).json(new ApiResponse(200, null, 'Record deleted successfully'));
});

module.exports = {
  getAllRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
};
