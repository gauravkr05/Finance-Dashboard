/**
 * modules/dashboard/dashboard.service.js - Dashboard Analytics Business Logic
 * 
 * This is the most interesting service — it uses MongoDB aggregation pipelines
 * to compute analytics directly in the database instead of in Node.js.
 * 
 * Why aggregation pipelines?
 * - The database processes millions of records much faster than JavaScript
 * - We only send the final result over the network, not all raw records
 * - MongoDB's $group, $match, $sort operators are optimized for this
 * 
 * Dashboard provides:
 * 1. Summary: Total income, expenses, net balance, record count
 * 2. Category totals: Spending/income grouped by category
 * 3. Monthly trends: Income vs expense over the last N months
 * 4. Recent activity: Latest 10 records
 */

const Record = require('../../models/Record');

/**
 * Get overall financial summary
 * 
 * Uses $group with $cond to calculate income and expense totals
 * in a single database query.
 * 
 * Returns: { totalIncome, totalExpenses, netBalance, recordCount }
 */
const getSummary = async () => {
  const result = await Record.aggregate([
    // Step 1: Only include non-deleted records
    { $match: { isDeleted: false } },

    // Step 2: Group ALL records into one document and calculate totals
    {
      $group: {
        _id: null, // null means "group everything together"
        totalIncome: {
          // Add amount only if type is 'income', otherwise add 0
          $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
        },
        totalExpenses: {
          $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
        },
        recordCount: { $sum: 1 }, // Count all records
      },
    },

    // Step 3: Shape the output (add netBalance, remove _id)
    {
      $project: {
        _id: 0,
        totalIncome: { $round: ['$totalIncome', 2] },
        totalExpenses: { $round: ['$totalExpenses', 2] },
        netBalance: {
          $round: [{ $subtract: ['$totalIncome', '$totalExpenses'] }, 2],
        },
        recordCount: 1,
      },
    },
  ]);

  // If no records exist, return zeros
  return result[0] || { totalIncome: 0, totalExpenses: 0, netBalance: 0, recordCount: 0 };
};

/**
 * Get totals grouped by category
 * 
 * Optionally filter by type (income/expense).
 * Returns an array like:
 *   [{ category: 'salary', type: 'income', total: 500000, count: 5 }, ...]
 * 
 * @param {string} type - Optional: 'income' or 'expense'
 */
const getCategoryTotals = async (type) => {
  const matchStage = { isDeleted: false };
  if (type) {
    matchStage.type = type;
  }

  const result = await Record.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        category: '$_id.category',
        type: '$_id.type',
        total: { $round: ['$total', 2] },
        count: 1,
      },
    },
    { $sort: { total: -1 } }, // Sort by highest total first
  ]);

  return result;
};

/**
 * Get monthly income vs expense trends
 * 
 * Groups records by year and month, calculates income and expense
 * for each month. Returns the last N months of data.
 * 
 * @param {number} months - Number of months to look back (default: 6)
 * 
 * Returns:
 *   [{ year: 2024, month: 10, income: 50000, expense: 30000 }, ...]
 */
const getMonthlyTrends = async (months = 6) => {
  // Calculate the start date (N months ago from today)
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);

  const result = await Record.aggregate([
    {
      $match: {
        isDeleted: false,
        date: { $gte: startDate },
      },
    },
    {
      $group: {
        // Group by year + month combination
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
        },
        income: {
          $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
        },
        expense: {
          $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        income: { $round: ['$income', 2] },
        expense: { $round: ['$expense', 2] },
      },
    },
    { $sort: { year: 1, month: 1 } }, // Chronological order
  ]);

  return result;
};

/**
 * Get recent activity (last 10 records)
 * Used as an activity feed on the dashboard
 */
const getRecentActivity = async () => {
  const records = await Record.find({ isDeleted: false })
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(10);

  return records;
};

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity };
