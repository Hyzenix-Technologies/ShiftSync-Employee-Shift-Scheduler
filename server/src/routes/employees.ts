import { Router } from 'express';
import mongoose from 'mongoose';
import { Employee } from '../models/Employee.js';
import { Shift } from '../models/Shift.js';
import { AppError } from '../middleware/errorHandler.js';

export const employeeRouter = Router();

employeeRouter.get('/', async (req, res) => {
  const query = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const filter = query
    ? { $or: [{ fullName: { $regex: query, $options: 'i' } }, { email: { $regex: query, $options: 'i' } }] }
    : {};
  const employees = await Employee.find(filter).sort({ fullName: 1 });
  res.json(employees);
});

employeeRouter.get('/:id', async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) throw new AppError(404, 'Employee not found');
  res.json(employee);
});

employeeRouter.post('/', async (req, res) => {
  const employee = await Employee.create(req.body);
  res.status(201).json(employee);
});

employeeRouter.put('/:id', async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!employee) throw new AppError(404, 'Employee not found');
  res.json(employee);
});

employeeRouter.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid employee identifier');
  const employee = await Employee.findById(req.params.id);
  if (!employee) throw new AppError(404, 'Employee not found');

  const shiftResult = await Shift.deleteMany({ employee: employee._id });
  await employee.deleteOne();
  res.json({ message: 'Employee deleted', deletedShifts: shiftResult.deletedCount });
});
