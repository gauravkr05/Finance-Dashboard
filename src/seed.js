/**
 * src/seed.js - Database Seeder Script
 * 
 * Run with: npm run seed
 * 
 * This script:
 * 1. Connects to MongoDB
 * 2. Clears existing users and records
 * 3. Creates 3 sample users (one per role: admin, analyst, viewer)
 * 4. Creates 20 sample financial records across various categories
 * 
 * Purpose:
 * - Quick setup for testing the API with Postman or Thunder Client
 * - Demonstrates realistic data for dashboard analytics
 * - Saves time during development and demo
 * 
 * Sample credentials after seeding:
 *   Admin:   admin@example.com   / password123
 *   Analyst: analyst@example.com / password123
 *   Viewer:  viewer@example.com  / password123
 */

const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const User = require('./models/User');
const Record = require('./models/Record');

const connectDB = require('./config/db');

// Sample users - one for each role
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
    isActive: true,
  },
  {
    name: 'Analyst User',
    email: 'analyst@example.com',
    password: 'password123',
    role: 'analyst',
    isActive: true,
  },
  {
    name: 'Viewer User',
    email: 'viewer@example.com',
    password: 'password123',
    role: 'viewer',
    isActive: true,
  },
];

/**
 * Generate sample financial records
 * Creates a mix of income and expense records across months and categories
 * 
 * @param {string} adminId - The admin user's ID (who "created" these records)
 */
const generateRecords = (adminId) => {
  return [
    // Income records
    {
      amount: 500000,
      type: 'income',
      category: 'Client Payment',
      date: new Date('2025-01-15'),
      description: 'Payment from Acme Corp for consulting',
      createdBy: adminId,
    },
    {
      amount: 300000,
      type: 'income',
      category: 'Client Payment',
      date: new Date('2025-02-10'),
      description: 'Payment from Beta Ltd for development work',
      createdBy: adminId,
    },
    {
      amount: 150000,
      type: 'income',
      category: 'Freelance',
      date: new Date('2025-02-20'),
      description: 'Freelance UI design project',
      createdBy: adminId,
    },
    {
      amount: 450000,
      type: 'income',
      category: 'Client Payment',
      date: new Date('2025-03-05'),
      description: 'Quarterly retainer from Gamma Inc',
      createdBy: adminId,
    },
    {
      amount: 80000,
      type: 'income',
      category: 'Interest',
      date: new Date('2025-03-25'),
      description: 'Bank FD interest',
      createdBy: adminId,
    },
    {
      amount: 600000,
      type: 'income',
      category: 'Client Payment',
      date: new Date('2025-04-01'),
      description: 'Annual contract payment from Delta Corp',
      createdBy: adminId,
    },

    // Expense records
    {
      amount: 200000,
      type: 'expense',
      category: 'Salary',
      date: new Date('2025-01-30'),
      description: 'Monthly salaries for January',
      createdBy: adminId,
    },
    {
      amount: 45000,
      type: 'expense',
      category: 'Rent',
      date: new Date('2025-01-05'),
      description: 'Office rent for January',
      createdBy: adminId,
    },
    {
      amount: 15000,
      type: 'expense',
      category: 'Utilities',
      date: new Date('2025-01-20'),
      description: 'Electricity and internet bill',
      createdBy: adminId,
    },
    {
      amount: 200000,
      type: 'expense',
      category: 'Salary',
      date: new Date('2025-02-28'),
      description: 'Monthly salaries for February',
      createdBy: adminId,
    },
    {
      amount: 45000,
      type: 'expense',
      category: 'Rent',
      date: new Date('2025-02-05'),
      description: 'Office rent for February',
      createdBy: adminId,
    },
    {
      amount: 35000,
      type: 'expense',
      category: 'Software',
      date: new Date('2025-02-15'),
      description: 'AWS hosting and SaaS subscriptions',
      createdBy: adminId,
    },
    {
      amount: 200000,
      type: 'expense',
      category: 'Salary',
      date: new Date('2025-03-30'),
      description: 'Monthly salaries for March',
      createdBy: adminId,
    },
    {
      amount: 45000,
      type: 'expense',
      category: 'Rent',
      date: new Date('2025-03-05'),
      description: 'Office rent for March',
      createdBy: adminId,
    },
    {
      amount: 25000,
      type: 'expense',
      category: 'Travel',
      date: new Date('2025-03-12'),
      description: 'Client meeting travel expenses',
      createdBy: adminId,
    },
    {
      amount: 12000,
      type: 'expense',
      category: 'Office Supplies',
      date: new Date('2025-03-18'),
      description: 'Stationery and equipment',
      createdBy: adminId,
    },
    {
      amount: 200000,
      type: 'expense',
      category: 'Salary',
      date: new Date('2025-04-30'),
      description: 'Monthly salaries for April',
      createdBy: adminId,
    },
    {
      amount: 45000,
      type: 'expense',
      category: 'Rent',
      date: new Date('2025-04-05'),
      description: 'Office rent for April',
      createdBy: adminId,
    },
    {
      amount: 60000,
      type: 'expense',
      category: 'Marketing',
      date: new Date('2025-04-10'),
      description: 'Digital marketing campaign',
      createdBy: adminId,
    },
    {
      amount: 18000,
      type: 'expense',
      category: 'Utilities',
      date: new Date('2025-04-20'),
      description: 'Electricity, internet, and water bill',
      createdBy: adminId,
    },
  ];
};

/**
 * Main seed function
 */
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Record.deleteMany({});
    console.log('Cleared existing data');

    // Create users (passwords are auto-hashed by the pre-save hook)
    const createdUsers = await User.create(sampleUsers);
    console.log(`Created ${createdUsers.length} users`);

    // Find the admin user to use as record creator
    const adminUser = createdUsers.find((user) => user.role === 'admin');

    // Create financial records
    const records = generateRecords(adminUser._id);
    const createdRecords = await Record.create(records);
    console.log(`Created ${createdRecords.length} financial records`);

    console.log('\n--- Seed Complete ---');
    console.log('Login credentials:');
    console.log('  Admin:   admin@example.com   / password123');
    console.log('  Analyst: analyst@example.com / password123');
    console.log('  Viewer:  viewer@example.com  / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
