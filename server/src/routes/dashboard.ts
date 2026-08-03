import { Router } from 'express';
import { Employee } from '../models/Employee.js';
import { Shift } from '../models/Shift.js';

export const dashboardRouter = Router();

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

dashboardRouter.get('/', async (_req, res) => {
  const now = new Date();
  const today = localDateString(now);
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const monday = new Date(now);
  const day = monday.getDay();
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const [totalEmployees, todayShifts, upcomingShifts, weeklyShifts, nextShifts] = await Promise.all([
    Employee.countDocuments(),
    Shift.countDocuments({ shiftDate: today, status: { $ne: 'Cancelled' } }),
    Shift.countDocuments({
      status: 'Scheduled',
      $or: [{ shiftDate: { $gt: today } }, { shiftDate: today, endTime: { $gt: currentTime } }],
    }),
    Shift.find({
      shiftDate: { $gte: localDateString(monday), $lte: localDateString(sunday) },
      status: { $ne: 'Cancelled' },
    }).select('durationMinutes'),
    Shift.find({
      status: 'Scheduled',
      $or: [{ shiftDate: { $gt: today } }, { shiftDate: today, endTime: { $gt: currentTime } }],
    })
      .populate('employee', 'fullName jobTitle department')
      .sort({ shiftDate: 1, startTime: 1 })
      .limit(5),
  ]);

  const weeklyMinutes = weeklyShifts.reduce((sum, shift) => sum + shift.durationMinutes, 0);
  res.json({
    totalEmployees,
    todayShifts,
    upcomingShifts,
    weeklyHours: Math.round((weeklyMinutes / 60) * 10) / 10,
    nextShifts,
  });
});
