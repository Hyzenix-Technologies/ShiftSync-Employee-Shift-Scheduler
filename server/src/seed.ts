import 'dotenv/config';
import mongoose from 'mongoose';
import { seedDatabase } from './seedData.js';

const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/shiftsync';

try {
  await mongoose.connect(mongoUri);
  await seedDatabase(true);
  console.log('Seed complete: 5 employees and 8 shifts created.');
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
