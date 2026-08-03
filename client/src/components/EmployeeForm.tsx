import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ApiError, api } from '../lib/api';
import { departments, type Employee, type EmployeeInput } from '../types';

const emptyEmployee: EmployeeInput = {
  fullName: '',
  email: '',
  phone: '',
  department: 'Operations',
  jobTitle: '',
};

export function EmployeeForm({ employee, onCancel, onSaved }: {
  employee?: Employee | null;
  onCancel: () => void;
  onSaved: (employee: Employee) => void;
}) {
  const [form, setForm] = useState<EmployeeInput>(employee ? {
    fullName: employee.fullName,
    email: employee.email,
    phone: employee.phone,
    department: employee.department,
    jobTitle: employee.jobTitle,
  } : emptyEmployee);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const update = (field: keyof EmployeeInput, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    const validation: Record<string, string> = {};
    if (form.fullName.trim().length < 2) validation.fullName = 'Enter the employee’s full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) validation.email = 'Enter a valid email address';
    if (!/^[+()\d\s-]{7,24}$/.test(form.phone)) validation.phone = 'Enter a valid phone number';
    if (form.jobTitle.trim().length < 2) validation.jobTitle = 'Enter a job title';
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), jobTitle: form.jobTitle.trim() };
      const saved = employee ? await api.employees.update(employee._id, payload) : await api.employees.create(payload);
      onSaved(saved);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.details ?? { form: error.message });
      } else {
        setErrors({ form: 'Unable to save this employee' });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      {errors.form && <div className="mb-5 rounded-xl border border-red-300/15 bg-red-300/[0.06] px-4 py-3 text-sm text-red-300">{errors.form}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field sm:col-span-2">
          <span className="field-label">Full name</span>
          <input className="input" value={form.fullName} onChange={(event) => update('fullName', event.target.value)} placeholder="e.g. Jordan Lee" autoFocus />
          {errors.fullName && <span className="field-error">{errors.fullName}</span>}
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input className="input" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="jordan@company.com" />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>
        <label className="field">
          <span className="field-label">Phone</span>
          <input className="input" type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} placeholder="+1 555 0123" />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </label>
        <label className="field">
          <span className="field-label">Department</span>
          <select className="input" value={form.department} onChange={(event) => update('department', event.target.value)}>
            {departments.map((department) => <option key={department}>{department}</option>)}
          </select>
          {errors.department && <span className="field-error">{errors.department}</span>}
        </label>
        <label className="field">
          <span className="field-label">Job title</span>
          <input className="input" value={form.jobTitle} onChange={(event) => update('jobTitle', event.target.value)} placeholder="e.g. Store supervisor" />
          {errors.jobTitle && <span className="field-error">{errors.jobTitle}</span>}
        </label>
      </div>
      <div className="mt-7 flex justify-end gap-3 border-t border-white/[0.06] pt-5">
        <button type="button" className="button-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className="button-primary" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}{employee ? 'Save changes' : 'Add employee'}
        </button>
      </div>
    </form>
  );
}
