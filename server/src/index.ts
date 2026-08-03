import 'express-async-errors';
import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { dashboardRouter } from './routes/dashboard.js';
import { employeeRouter } from './routes/employees.js';
import { shiftRouter } from './routes/shifts.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { seedDatabase } from './seedData.js';

const app = express();
const port = Number(process.env.PORT ?? 5000);
const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/shiftsync';
const clientUrl = process.env.CLIENT_URL ?? 'http://localhost:5173';

app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});
app.use('/api/dashboard', dashboardRouter);
app.use('/api/employees', employeeRouter);
app.use('/api/shifts', shiftRouter);
app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(mongoUri);
    const seeded = await seedDatabase(false);
    if (seeded) console.log('Sample data created: 5 employees and 8 shifts.');
    app.listen(port, () => {
      console.log(`ShiftSync API running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Unable to start ShiftSync API:', error);
    process.exit(1);
  }
}

void start();
