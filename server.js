/**
 * server.js - Entry point of the application
 * 
 * This file is responsible for:
 * 1. Loading environment variables
 * 2. Connecting to MongoDB
 * 3. Starting the Express server
 * 
 * We separate server.js from app.js so that:
 * - app.js handles Express setup (routes, middleware)
 * - server.js handles startup concerns (DB connection, port binding)
 * This makes testing easier since you can import app without starting the server.
 */

const dotenv = require('dotenv');

// Load .env variables BEFORE importing anything else
// so that process.env.MONGO_URI etc. are available everywhere
dotenv.config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

/**
 * Start the server
 * We use an async IIFE (Immediately Invoked Function Expression)
 * to use await at the top level
 */
(async () => {
  try {
    // Step 1: Connect to MongoDB first
    await connectDB();

    // Step 2: Start Express server only after DB is connected
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
})();
