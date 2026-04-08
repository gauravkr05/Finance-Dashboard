/**
 * modules/dashboard/dashboard.controller.js - Dashboard HTTP Handlers
 * 
 * Serves aggregated analytics data for the frontend dashboard.
 * Different endpoints have different access levels:
 * - Summary & Recent: All authenticated users
 * - Category totals & Trends: Analyst and Admin only
 */

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const dashboardService = require('./dashboard.service');

/**
 * @desc    Get financial summary (total income, expenses, balance)
 * @route   GET /api/dashboard/summary
 * @access  Private (all roles)
 */
const getSummary = asyncHandler(async (req, res) => {
  const summary = await dashboardService.getSummary();

  res.status(200).json(new ApiResponse(200, summary, 'Summary fetched successfully'));
});

/**
 * @desc    Get totals grouped by category
 * @route   GET /api/dashboard/category-totals
 * @access  Private (analyst, admin)
 * @query   type - Optional filter by 'income' or 'expense'
 */
const getCategoryTotals = asyncHandler(async (req, res) => {
  const { type } = req.query;

  const totals = await dashboardService.getCategoryTotals(type);

  res.status(200).json(new ApiResponse(200, totals, 'Category totals fetched successfully'));
});

/**
 * @desc    Get monthly income vs expense trends
 * @route   GET /api/dashboard/trends
 * @access  Private (analyst, admin)
 * @query   months - Number of months to look back (default: 6)
 */
const getMonthlyTrends = asyncHandler(async (req, res) => {
  const months = parseInt(req.query.months) || 6;

  const trends = await dashboardService.getMonthlyTrends(months);

  res.status(200).json(new ApiResponse(200, trends, 'Trends fetched successfully'));
});

/**
 * @desc    Get recent activity (last 10 records)
 * @route   GET /api/dashboard/recent
 * @access  Private (all roles)
 */
const getRecentActivity = asyncHandler(async (req, res) => {
  const records = await dashboardService.getRecentActivity();

  res.status(200).json(new ApiResponse(200, records, 'Recent activity fetched successfully'));
});

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity };
