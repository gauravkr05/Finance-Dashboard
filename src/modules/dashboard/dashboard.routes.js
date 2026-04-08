/**
 * modules/dashboard/dashboard.routes.js - Dashboard Route Definitions
 * 
 * Access is tiered:
 * - Summary & Recent: All authenticated users (viewer, analyst, admin)
 * - Category totals & Trends: Analyst and Admin only
 * 
 * This tiered approach makes roles meaningful:
 * - Viewers see the big picture (summary + recent)
 * - Analysts dig deeper (category breakdown + monthly trends)
 * - Admins see everything (same as analyst for dashboard)
 * 
 * Route summary:
 *   GET /api/dashboard/summary         - All roles
 *   GET /api/dashboard/category-totals - Analyst + Admin
 *   GET /api/dashboard/trends          - Analyst + Admin
 *   GET /api/dashboard/recent          - All roles
 */

const express = require('express');
const router = express.Router();

// Middleware
const auth = require('../../middleware/auth');
const roleGuard = require('../../middleware/roleGuard');

// Controller functions
const {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentActivity,
} = require('./dashboard.controller');

// All dashboard routes require authentication
router.use(auth);

// Accessible by all authenticated users
router.get('/summary', getSummary);
router.get('/recent', getRecentActivity);

// Restricted to analyst and admin
router.get('/category-totals', roleGuard(['analyst', 'admin']), getCategoryTotals);
router.get('/trends', roleGuard(['analyst', 'admin']), getMonthlyTrends);

module.exports = router;
