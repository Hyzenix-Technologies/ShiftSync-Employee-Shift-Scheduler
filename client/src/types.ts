export const departments = ['Operations', 'Sales', 'Customer Success', 'Marketing', 'Finance'] as const;
export type Department = (typeof departments)[number];
export const shiftStatuses = ['Scheduled', 'Completed', 'Cancelled'] as const;
export type ShiftStatus = (typeof shiftStatuses)[number];

export type Employee = {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  department: Department;
  jobTitle: string;
  createdAt: string;
  updatedAt: string;
};

export type EmployeeInput = Omit<Employee, '_id' | 'createdAt' | 'updatedAt'>;

export type Shift = {
  _id: string;
  employee: Pick<Employee, '_id' | 'fullName' | 'email' | 'jobTitle' | 'department'>;
  shiftDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  department: Department;
  notes: string;
  status: ShiftStatus;
  createdAt: string;
  updatedAt: string;
};

export type ShiftInput = {
  employee: string;
  shiftDate: string;
  startTime: string;
  endTime: string;
  department: Department;
  notes: string;
  status: ShiftStatus;
};

export type DashboardData = {
  totalEmployees: number;
  todayShifts: number;
  upcomingShifts: number;
  weeklyHours: number;
  nextShifts: Shift[];
};
