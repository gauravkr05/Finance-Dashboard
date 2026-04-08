/**
 * models/Record.js - Mongoose schema for financial records
 * 
 * Each record represents a single financial transaction.
 * 
 * Fields:
 * - amount: Transaction amount (must be positive)
 * - type: Either 'income' or 'expense'
 * - category: Category like 'salary', 'rent', 'utilities', etc.
 * - date: When the transaction occurred
 * - description: Optional notes about the transaction
 * - createdBy: Reference to the User who created this record
 * - isDeleted: Soft delete flag (record stays in DB but is hidden)
 * 
 * Soft delete approach:
 *   Instead of permanently removing records, we set isDeleted = true.
 *   This preserves data integrity and allows recovery if needed.
 *   All queries filter out soft-deleted records automatically.
 */

const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: ['income', 'expense'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [30, 'Category cannot exceed 30 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Index on commonly queried fields for better performance
 * 
 * Compound index on (type, category, date) helps with:
 * - Filtering by type
 * - Filtering by category
 * - Sorting/filtering by date
 * - Any combination of these filters
 */
recordSchema.index({ type: 1, category: 1, date: -1 });
recordSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Record', recordSchema);
