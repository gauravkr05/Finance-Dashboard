/**
 * modules/record/record.validation.js - Joi schemas for financial records
 * 
 * Defines what valid record data looks like for create and update operations.
 */

const Joi = require('joi');

const createRecordSchema = Joi.object({
  amount: Joi.number().positive().required().messages({
    'number.positive': 'Amount must be a positive number',
    'any.required': 'Amount is required',
  }),
  type: Joi.string().valid('income', 'expense').required().messages({
    'any.only': 'Type must be either income or expense',
    'any.required': 'Type is required',
  }),
  category: Joi.string().trim().max(30).required().messages({
    'string.max': 'Category cannot exceed 30 characters',
    'any.required': 'Category is required',
  }),
  date: Joi.date().iso().default(Date.now).messages({
    'date.format': 'Date must be a valid ISO date format (YYYY-MM-DD)',
  }),
  description: Joi.string().trim().max(200).allow('').default('').messages({
    'string.max': 'Description cannot exceed 200 characters',
  }),
});

/**
 * Update schema is similar to create but all fields are optional
 * At least one field must be provided (using .min(1))
 */
const updateRecordSchema = Joi.object({
  amount: Joi.number().positive().messages({
    'number.positive': 'Amount must be a positive number',
  }),
  type: Joi.string().valid('income', 'expense').messages({
    'any.only': 'Type must be either income or expense',
  }),
  category: Joi.string().trim().max(30).messages({
    'string.max': 'Category cannot exceed 30 characters',
  }),
  date: Joi.date().iso().messages({
    'date.format': 'Date must be a valid ISO date format',
  }),
  description: Joi.string().trim().max(200).allow('').messages({
    'string.max': 'Description cannot exceed 200 characters',
  }),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

module.exports = { createRecordSchema, updateRecordSchema };
