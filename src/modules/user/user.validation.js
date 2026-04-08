/**
 * modules/user/user.validation.js - Joi schemas for user management routes
 */

const Joi = require('joi');

const updateRoleSchema = Joi.object({
  role: Joi.string().valid('viewer', 'analyst', 'admin').required().messages({
    'any.only': 'Role must be one of: viewer, analyst, admin',
    'any.required': 'Role is required',
  }),
});

const updateStatusSchema = Joi.object({
  isActive: Joi.boolean().required().messages({
    'any.required': 'isActive is required (true or false)',
  }),
});

module.exports = { updateRoleSchema, updateStatusSchema };
