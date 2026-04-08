/**
 * models/User.js - Mongoose schema for users
 * 
 * Fields:
 * - name: Full name of the user
 * - email: Unique email used for login
 * - password: Hashed password (never stored in plain text)
 * - role: One of 'viewer', 'analyst', 'admin' (default: viewer)
 * - isActive: Whether the user account is active (admin can deactivate)
 * 
 * Key features:
 * - Password is automatically hashed before saving using bcrypt
 * - comparePassword method to verify login credentials
 * - Password field is excluded from queries by default (select: false)
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: ['viewer', 'analyst', 'admin'],
      default: 'viewer',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

/**
 * Pre-save hook: Hash password before saving to database
 * 
 * This runs every time a user document is saved.
 * We check isModified('password') to avoid re-hashing
 * an already hashed password during profile updates.
 * 
 * bcrypt salt rounds = 10 (industry standard for good security vs speed tradeoff)
 */
userSchema.pre('save', async function (next) {
  // Only hash if password was changed or is new
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Instance method: Compare entered password with hashed password
 * Used during login to verify credentials
 * 
 * @param {string} enteredPassword - Plain text password from login request
 * @returns {boolean} - true if passwords match
 */
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
