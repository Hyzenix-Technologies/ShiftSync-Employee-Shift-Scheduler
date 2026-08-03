import { Router } from 'express';
import mongoose from 'mongoose';
import { Employee } from '../models/Employee.js';
import { Shift } from '../models/Shift.js';
import { AppError } from '../middleware/errorHandler.js';

export const shiftRouter = Router();

type ShiftInput = {
  employee?: string;
  shiftDate?: string;
  startTime?: string;
  endTime?: string;
  department?: string;
  notes?: string;
  status?: string;
};

function minutesFromTime(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

async function validateAndPrepareShift(body: ShiftInput, excludeId?: string) {
  const required: Array<keyof ShiftInput> = ['employee', 'shiftDate', 'startTime', 'endTime', 'department', 'status'];
  const missing = required.filter((field) => !body[field]);
  if (missing.length) {
    throw new AppError(400, 'Please complete all required shift fields', Object.fromEntries(missing.map((field) => [field, 'Required'])));
  }

  if (!mongoose.isValidObjectId(body.employee)) throw new AppError(400, 'Select a valid employee');
  const employee = await Employee.findById(body.employee);
  if (!employee) throw new AppError(404, 'The selected employee no longer exists');

  const start = minutesFromTime(body.startTime as string);
  const end = minutesFromTime(body.endTime as string);
  if (end <= start) {
    throw new AppError(400, 'End time must be later than start time', { endTime: 'Choose a later time' });
  }

  const overlapFilter: Record<string, unknown> = {
    employee: body.employee,
    shiftDate: body.shiftDate,
    status: { $ne: 'Cancelled' },
    startTime: { $lt: body.endTime },
    endTime: { $gt: body.startTime },
  };
  if (excludeId) overlapFilter._id = { $ne: excludeId };

  if (body.status !== 'Cancelled') {
    const overlap = await Shift.findOne(overlapFilter).populate('employee', 'fullName');
    if (overlap) {
      throw new AppError(409, `${employee.fullName} already has a shift from ${overlap.startTime} to ${overlap.endTime} on this date`, {
        startTime: 'Overlaps another shift',
        endTime: 'Overlaps another shift',
      });
    }
  }

  return {
    ...body,
    durationMinutes: end - start,
    notes: body.notes?.trim() ?? '',
  };
}

shiftRouter.get('/', async (req, res) => {
  const { search, department, date } = req.query;
  const filter: Record<string, unknown> = {};
  if (typeof department === 'string' && department) filter.department = department;
  if (typeof date === 'string' && date) filter.shiftDate = date;

  if (typeof search === 'string' && search.trim()) {
    const employees = await Employee.find({ fullName: { $regex: search.trim(), $options: 'i' } }).select('_id');
    filter.employee = { $in: employees.map((employee) => employee._id) };
  }

  const shifts = await Shift.find(filter)
    .populate('employee', 'fullName email jobTitle department')
    .sort({ shiftDate: 1, startTime: 1 });
  res.json(shifts);
});

shiftRouter.get('/:id', async (req, res) => {
  const shift = await Shift.findById(req.params.id).populate('employee', 'fullName email jobTitle department');
  if (!shift) throw new AppError(404, 'Shift not found');
  res.json(shift);
});

shiftRouter.post('/', async (req, res) => {
  const prepared = await validateAndPrepareShift(req.body);
  const shift = await Shift.create(prepared);
  await shift.populate('employee', 'fullName email jobTitle department');
  res.status(201).json(shift);
});

shiftRouter.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid shift identifier');
  const prepared = await validateAndPrepareShift(req.body, req.params.id);
  const shift = await Shift.findByIdAndUpdate(req.params.id, prepared, { new: true, runValidators: true }).populate(
    'employee',
    'fullName email jobTitle department',
  );
  if (!shift) throw new AppError(404, 'Shift not found');
  res.json(shift);
});

shiftRouter.delete('/:id', async (req, res) => {
  const shift = await Shift.findByIdAndDelete(req.params.id);
  if (!shift) throw new AppError(404, 'Shift not found');
  res.json({ message: 'Shift deleted' });
});
