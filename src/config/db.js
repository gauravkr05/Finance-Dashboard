/**
 * config/db.js - MongoDB connection handler
 * 
 * Uses Mongoose to connect to MongoDB.
 * The connection string comes from the .env file.
 * 
 * Why a separate file?
 * - Keeps database logic isolated from server startup
 * - Easy to swap databases or add connection options later
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
