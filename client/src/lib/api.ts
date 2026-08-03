import type { DashboardData, Employee, EmployeeInput, Shift, ShiftInput } from '../types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export class ApiError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(message: string, status: number, details?: Record<string, string>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
  } catch {
    throw new ApiError('Could not reach the ShiftSync server. Check that the backend is running.', 0);
  }

  const payload = (await response.json().catch(() => ({}))) as {
    message?: string;
    details?: Record<string, string>;
  };
  if (!response.ok) throw new ApiError(payload.message ?? 'Request failed', response.status, payload.details);
  return payload as T;
}

export const api = {
  dashboard: () => request<DashboardData>('/dashboard'),
  employees: {
    list: (search = '') => request<Employee[]>(`/employees${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    create: (input: EmployeeInput) => request<Employee>('/employees', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, input: EmployeeInput) => request<Employee>(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (id: string) => request<{ message: string; deletedShifts: number }>(`/employees/${id}`, { method: 'DELETE' }),
  },
  shifts: {
    list: (filters: { search?: string; department?: string; date?: string } = {}) => {
      const query = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => value && query.set(key, value));
      const suffix = query.toString() ? `?${query.toString()}` : '';
      return request<Shift[]>(`/shifts${suffix}`);
    },
    create: (input: ShiftInput) => request<Shift>('/shifts', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: string, input: ShiftInput) => request<Shift>(`/shifts/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (id: string) => request<{ message: string }>(`/shifts/${id}`, { method: 'DELETE' }),
  },
};
