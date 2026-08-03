import { Clock3, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ApiError, api } from '../lib/api';
import { calculateDuration, formatDuration } from '../lib/format';
import { departments, shiftStatuses, type Department, type Employee, type Shift, type ShiftInput } from '../types';

function todayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function ShiftForm({ shift, employees, onCancel, onSaved }: {
  shift?: Shift | null;
  employees: Employee[];
  onCancel: () => void;
  onSaved: (shift: Shift) => void;
}) {
  const defaultEmployee = employees[0];
  const [form, setForm] = useState<ShiftInput>(shift ? {
    employee: shift.employee._id,
    shiftDate: shift.shiftDate,
    startTime: shift.startTime,
    endTime: shift.endTime,
    department: shift.department,
    notes: shift.notes,
    status: shift.status,
  } : {
    employee: defaultEmployee?._id ?? '',
    shiftDate: todayString(),
    startTime: '09:00',
    endTime: '17:00',
    department: defaultEmployee?.department ?? 'Operations',
    notes: '',
    status: 'Scheduled',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const duration = calculateDuration(form.startTime, form.endTime);

  const update = <K extends keyof ShiftInput>(field: K, value: ShiftInput[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '', form: '' }));
  };

  const changeEmployee = (id: string) => {
    const selected = employees.find((employee) => employee._id === id);
    setForm((current) => ({ ...current, employee: id, department: selected?.department ?? current.department }));
    setErrors((current) => ({ ...current, employee: '' }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    const validation: Record<string, string> = {};
    if (!form.employee) validation.employee = 'Select an employee';
    if (!form.shiftDate) validation.shiftDate = 'Select a shift date';
    if (!form.startTime) validation.startTime = 'Select a start time';
    if (!form.endTime) validation.endTime = 'Select an end time';
    if (duration <= 0) validation.endTime = 'End time must be later than start time';
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }

    setSaving(true);
    try {
      const saved = shift ? await api.shifts.update(shift._id, form) : await api.shifts.create(form);
      onSaved(saved);
    } catch (error) {
      if (error instanceof ApiError) setErrors({ ...(error.details ?? {}), form: error.message });
      else setErrors({ form: 'Unable to save this shift' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      {errors.form && <div className="mb-5 rounded-xl border border-red-300/15 bg-red-300/[0.06] px-4 py-3 text-sm leading-5 text-red-300">{errors.form}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field sm:col-span-2">
          <span className="field-label">Employee</span>
          <select className="input" value={form.employee} onChange={(event) => changeEmployee(event.target.value)} autoFocus>
            <option value="" disabled>Select an employee</option>
            {employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.fullName} · {employee.jobTitle}</option>)}
          </select>
          {errors.employee && <span className="field-error">{errors.employee}</span>}
        </label>
        <label className="field sm:col-span-2">
          <span className="field-label">Shift date</span>
          <input className="input" type="date" value={form.shiftDate} onChange={(event) => update('shiftDate', event.target.value)} />
          {errors.shiftDate && <span className="field-error">{errors.shiftDate}</span>}
        </label>
        <label className="field">
          <span className="field-label">Start time</span>
          <input className="input" type="time" value={form.startTime} onChange={(event) => update('startTime', event.target.value)} />
          {errors.startTime && <span className="field-error">{errors.startTime}</span>}
        </label>
        <label className="field">
          <span className="field-label">End time</span>
          <input className="input" type="time" value={form.endTime} onChange={(event) => update('endTime', event.target.value)} />
          {errors.endTime && <span className="field-error">{errors.endTime}</span>}
        </label>
        <div className={`sm:col-span-2 flex items-center gap-3 rounded-xl border px-4 py-3 ${duration > 0 ? 'border-cyan-300/15 bg-cyan-300/[0.05]' : 'border-orange-300/15 bg-orange-300/[0.05]'}`}>
          <Clock3 className={`h-4 w-4 ${duration > 0 ? 'text-cyan-300' : 'text-orange-300'}`} />
          <span className="text-xs font-semibold text-slate-400">Calculated duration</span>
          <span className={`ml-auto text-sm font-bold ${duration > 0 ? 'text-cyan-200' : 'text-orange-300'}`}>{duration > 0 ? formatDuration(duration) : 'Invalid range'}</span>
        </div>
        <label className="field">
          <span className="field-label">Department</span>
          <select className="input" value={form.department} onChange={(event) => update('department', event.target.value as Department)}>
            {departments.map((department) => <option key={department}>{department}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Status</span>
          <select className="input" value={form.status} onChange={(event) => update('status', event.target.value as ShiftInput['status'])}>
            {shiftStatuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label className="field sm:col-span-2">
          <span className="field-label">Notes <span className="font-normal text-slate-600">(optional)</span></span>
          <textarea className="textarea" maxLength={500} value={form.notes} onChange={(event) => update('notes', event.target.value)} placeholder="Add coverage details, responsibilities, or a handoff note…" />
          <span className="block text-right text-[10px] text-slate-600">{form.notes.length}/500</span>
        </label>
      </div>
      <div className="mt-7 flex justify-end gap-3 border-t border-white/[0.06] pt-5">
        <button type="button" className="button-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className="button-primary" disabled={saving || employees.length === 0}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}{shift ? 'Save changes' : 'Create shift'}
        </button>
      </div>
    </form>
  );
}
