import { Schema, model } from 'mongoose';
import { departments } from './Employee.js';

export const shiftStatuses = ['Scheduled', 'Completed', 'Cancelled'] as const;

const shiftSchema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee is required'],
      index: true,
    },
    shiftDate: {
      type: String,
      required: [true, 'Shift date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Shift date must use YYYY-MM-DD'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Start time must use HH:mm'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'End time must use HH:mm'],
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: departments,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: shiftStatuses,
      default: 'Scheduled',
      index: true,
    },
  },
  { timestamps: true },
);

shiftSchema.index({ employee: 1, shiftDate: 1, startTime: 1, endTime: 1 });

export const Shift = model('Shift', shiftSchema);
