import { Employee } from './models/Employee.js';
import { Shift } from './models/Shift.js';

function dateAtOffset(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function durationMinutes(startTime: string, endTime: string) {
  const [startHour = 0, startMinute = 0] = startTime.split(':').map(Number);
  const [endHour = 0, endMinute = 0] = endTime.split(':').map(Number);
  return endHour * 60 + endMinute - (startHour * 60 + startMinute);
}

export async function seedDatabase(reset = false) {
  if (reset) {
    await Promise.all([Employee.deleteMany({}), Shift.deleteMany({})]);
  } else {
    const [employeeCount, shiftCount] = await Promise.all([Employee.countDocuments(), Shift.countDocuments()]);
    if (employeeCount > 0 || shiftCount > 0) return false;
  }

  const employees = await Employee.insertMany([
    { fullName: 'Maya Chen', email: 'maya.chen@shiftsync.demo', phone: '+1 415 555 0142', department: 'Operations', jobTitle: 'Operations Lead' },
    { fullName: 'Liam Brooks', email: 'liam.brooks@shiftsync.demo', phone: '+1 415 555 0186', department: 'Sales', jobTitle: 'Sales Associate' },
    { fullName: 'Sofia Martinez', email: 'sofia.martinez@shiftsync.demo', phone: '+1 415 555 0164', department: 'Customer Success', jobTitle: 'Customer Specialist' },
    { fullName: 'Noah Williams', email: 'noah.williams@shiftsync.demo', phone: '+1 415 555 0127', department: 'Marketing', jobTitle: 'Marketing Coordinator' },
    { fullName: 'Ava Patel', email: 'ava.patel@shiftsync.demo', phone: '+1 415 555 0199', department: 'Finance', jobTitle: 'Finance Assistant' },
  ]);

  const byName = Object.fromEntries(employees.map((employee) => [employee.fullName, employee]));
  const rawShifts = [
    { name: 'Maya Chen', offset: -1, startTime: '08:00', endTime: '16:00', department: 'Operations', notes: 'Opening procedures and supplier delivery', status: 'Completed' },
    { name: 'Liam Brooks', offset: 0, startTime: '09:00', endTime: '17:00', department: 'Sales', notes: 'Floor coverage and client follow-ups', status: 'Scheduled' },
    { name: 'Sofia Martinez', offset: 0, startTime: '11:00', endTime: '19:00', department: 'Customer Success', notes: 'Priority inbox and onboarding calls', status: 'Scheduled' },
    { name: 'Maya Chen', offset: 1, startTime: '07:30', endTime: '15:30', department: 'Operations', notes: 'Weekly inventory count', status: 'Scheduled' },
    { name: 'Noah Williams', offset: 1, startTime: '10:00', endTime: '18:00', department: 'Marketing', notes: 'Campaign production block', status: 'Scheduled' },
    { name: 'Ava Patel', offset: 2, startTime: '08:30', endTime: '16:30', department: 'Finance', notes: 'Payroll reconciliation', status: 'Scheduled' },
    { name: 'Liam Brooks', offset: 3, startTime: '12:00', endTime: '20:00', department: 'Sales', notes: 'Late customer coverage', status: 'Scheduled' },
    { name: 'Sofia Martinez', offset: 4, startTime: '09:30', endTime: '14:30', department: 'Customer Success', notes: 'Weekend support rotation', status: 'Cancelled' },
  ] as const;

  await Shift.insertMany(
    rawShifts.map((shift) => ({
      employee: byName[shift.name]?._id,
      shiftDate: dateAtOffset(shift.offset),
      startTime: shift.startTime,
      endTime: shift.endTime,
      durationMinutes: durationMinutes(shift.startTime, shift.endTime),
      department: shift.department,
      notes: shift.notes,
      status: shift.status,
    })),
  );

  return true;
}
