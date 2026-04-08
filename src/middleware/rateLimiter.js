/**
 * middleware/rateLimiter.js - Rate Limiting Middleware
 * 
 * Rate limiting prevents abuse by restricting how many requests
 * a single IP address can make within a time window.
 * 
 * Why rate limiting?
 * - Prevents brute-force attacks on login (trying thousands of passwords)
 * - Protects against DDoS (flooding the server with requests)
 * - Ensures fair usage across all users
 * - Reduces server load from misbehaving clients
 * 
 * We define two limiters:
 * 1. globalLimiter  - Applied to ALL routes (generous limit)
 * 2. authLimiter    - Applied to login/register only (strict limit)
 * 
 * How it works:
 * - Each IP address gets a "request counter"
 * - Counter increments with every request
 * - Counter resets after the time window expires
 * - If counter exceeds the max, return 429 Too Many Requests
 */

const rateLimit = require('express-rate-limit');

/**
 * Global rate limiter - applies to all API routes
 * 
 * 100 requests per 15 minutes per IP address
 * This is generous enough for normal usage but catches abuse
 */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes (in milliseconds)
  max: 100,                    // Maximum 100 requests per window
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
  standardHeaders: true,       // Return rate limit info in headers (RateLimit-*)
  legacyHeaders: false,        // Disable X-RateLimit-* headers (deprecated)
});

/**
 * Auth rate limiter - stricter, applies to login and register only
 * 
 * 20 requests per 15 minutes per IP address
 * Prevents brute-force password attacks
 * 
 * Why stricter?
 * - Login attempts should be infrequent (you login once, get a token)
 * - An attacker trying passwords would hit this limit quickly
 * - Normal users won't notice (20 logins in 15 mins is plenty)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 20,                     // Maximum 20 requests per window
  message: {
    success: false,
    message: 'Too many login attempts from this IP, please try again after 15 minutes',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { globalLimiter, authLimiter };
