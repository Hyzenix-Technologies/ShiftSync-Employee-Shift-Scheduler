import { Schema, model } from 'mongoose';

export const departments = ['Operations', 'Sales', 'Customer Success', 'Marketing', 'Finance'] as const;

const employeeSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
      match: [/^[+()\d\s-]{7,24}$/, 'Enter a valid phone number'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: departments,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [2, 'Job title must be at least 2 characters'],
      maxlength: [80, 'Job title cannot exceed 80 characters'],
    },
  },
  { timestamps: true },
);

employeeSchema.index({ fullName: 'text', email: 'text' });

export const Employee = model('Employee', employeeSchema);
