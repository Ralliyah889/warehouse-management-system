const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { seedIfEmpty } = require('./seedData');

async function run() {
  const forceReset = process.argv.includes('--reset');
  try {
    await connectDB();
    await seedIfEmpty({ forceReset });
    console.log('Database seeding completed.');
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

run();
