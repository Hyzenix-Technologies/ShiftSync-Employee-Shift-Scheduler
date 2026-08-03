import { CalendarClock, CalendarPlus, Clock3, FilterX, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Modal } from '../components/Modal';
import { ShiftForm } from '../components/ShiftForm';
import { StatusBadge, TimingBadge, shiftRowClass } from '../components/ShiftVisuals';
import { EmptyState, ErrorState, PageLoader } from '../components/States';
import { useToast } from '../components/Toast';
import { ApiError, api } from '../lib/api';
import { formatDuration, formatLongDate, formatTime, initials } from '../lib/format';
import { useNavigation } from '../lib/navigation';
import { departments, type Employee, type Shift } from '../types';

export function ShiftsPage() {
  const { search: locationSearch, navigate } = useNavigation();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [date, setDate] = useState('');
  const [editing, setEditing] = useState<Shift | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Shift | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const { showToast } = useToast();

  const loadShifts = useCallback(async (showPageLoader = false) => {
    if (showPageLoader) setLoading(true); else setFiltering(true);
    setError('');
    try {
      setShifts(await api.shifts.list({ search, department, date }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load shifts');
    } finally {
      setLoading(false);
      setFiltering(false);
    }
  }, [search, department, date]);

  useEffect(() => {
    api.employees.list()
      .then(setEmployees)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Unable to load employees'));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadShifts(shifts.length === 0 && !search && !department && !date), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, department, date]);

  useEffect(() => {
    if (new URLSearchParams(locationSearch).get('new') !== '1' || !employees.length) return;
    setEditing(null);
    navigate('/shifts', { replace: true });
  }, [employees, locationSearch, navigate]);

  const openCreate = () => {
    if (!employees.length) {
      showToast('Add an employee before creating a shift', 'info');
      return;
    }
    setEditing(null);
  };

  const saved = (shift: Shift) => {
    showToast(editing ? 'Shift updated successfully' : 'Shift created successfully');
    setEditing(undefined);
    setShifts((current) => {
      const exists = current.some((item) => item._id === shift._id);
      const merged = exists ? current.map((item) => item._id === shift._id ? shift : item) : [...current, shift];
      return merged.sort((a, b) => `${a.shiftDate}${a.startTime}`.localeCompare(`${b.shiftDate}${b.startTime}`));
    });
    void loadShifts();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api.shifts.remove(deleting._id);
      setShifts((current) => current.filter((shift) => shift._id !== deleting._id));
      showToast('Shift deleted');
      setDeleting(null);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to delete shift', 'error');
    } finally { setDeleteBusy(false); }
  };

  const clearFilters = () => {
    setSearch('');
    setDepartment('');
    setDate('');
  };
  const hasFilters = Boolean(search || department || date);

  if (loading) return <PageLoader label="Loading the schedule" />;
  if (error && !shifts.length) return <ErrorState message={error} onRetry={() => void loadShifts(true)} />;

  return (
    <div>
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-cyan-300"><CalendarClock className="h-3.5 w-3.5" />Schedule control</div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Shifts</h1>
          <p className="mt-2 text-sm text-slate-500">Plan coverage with automatic conflict protection.</p>
        </div>
        <button className="button-primary" onClick={openCreate}><Plus className="h-4 w-4" />Create shift</button>
      </header>

      <section className="panel overflow-hidden">
        <div className="border-b border-white/[0.055] px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
            <label className="field min-w-0 flex-1">
              <span className="field-label">Search employee</span>
              <span className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" /><input className="input pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by employee name…" /></span>
            </label>
            <label className="field xl:w-56">
              <span className="field-label">Department</span>
              <select className="input" value={department} onChange={(event) => setDepartment(event.target.value)}><option value="">All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <label className="field xl:w-48">
              <span className="field-label">Shift date</span>
              <input className="input" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            </label>
            {hasFilters && <button className="button-secondary shrink-0" onClick={clearFilters}><FilterX className="h-4 w-4" />Clear</button>}
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-white/[0.045] px-5 py-3 sm:px-6">
          <p className="text-xs text-slate-500"><span className="font-semibold text-slate-300">{shifts.length}</span> shift{shifts.length === 1 ? '' : 's'} found</p>
          {filtering && <span className="flex items-center gap-2 text-[11px] text-cyan-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />Updating</span>}
        </div>

        {shifts.length ? (
          <div className={`table-shell transition-opacity ${filtering ? 'opacity-55' : 'opacity-100'}`}>
            <table className="data-table min-w-[1040px]">
              <thead><tr><th>Employee</th><th>Date</th><th>Time</th><th>Department</th><th>Status</th><th>Notes</th><th className="w-24">Actions</th></tr></thead>
              <tbody>
                {shifts.map((shift) => (
                  <tr key={shift._id} className={shiftRowClass(shift)}>
                    <td><div className="flex items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.055] text-[11px] font-bold text-cyan-200">{initials(shift.employee.fullName)}</div><div><p className="font-semibold text-slate-100">{shift.employee.fullName}</p><p className="mt-1 text-xs text-slate-600">{shift.employee.jobTitle}</p></div></div></td>
                    <td><p className="font-medium text-slate-300">{formatLongDate(shift.shiftDate)}</p><div className="mt-1"><TimingBadge shift={shift} /></div></td>
                    <td><p className="whitespace-nowrap font-medium text-slate-300">{formatTime(shift.startTime)} – {formatTime(shift.endTime)}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-600"><Clock3 className="h-3 w-3" />{formatDuration(shift.durationMinutes)}</p></td>
                    <td><span className="badge border-white/[0.08] bg-white/[0.035] text-slate-300">{shift.department}</span></td>
                    <td><StatusBadge status={shift.status} /></td>
                    <td><p className="max-w-[220px] truncate text-xs text-slate-500" title={shift.notes}>{shift.notes || '—'}</p></td>
                    <td><div className="flex items-center gap-1"><button className="icon-button" onClick={() => setEditing(shift)} aria-label={`Edit ${shift.employee.fullName}'s shift`}><Pencil className="h-4 w-4" /></button><button className="icon-button hover:!text-red-300" onClick={() => setDeleting(shift)} aria-label={`Delete ${shift.employee.fullName}'s shift`}><Trash2 className="h-4 w-4" /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={hasFilters ? Search : CalendarPlus} title={hasFilters ? 'No shifts match these filters' : 'No shifts scheduled'} description={hasFilters ? 'Adjust your employee search, department, or date to find other shifts.' : 'Create the first shift to start building your team schedule.'} action={hasFilters ? <button className="button-secondary" onClick={clearFilters}><FilterX className="h-4 w-4" />Clear filters</button> : <button className="button-primary" onClick={openCreate}><Plus className="h-4 w-4" />Create shift</button>} />
        )}
      </section>

      <Modal open={editing !== undefined} title={editing ? 'Edit shift' : 'Create shift'} subtitle={editing ? 'Adjust timing, assignment, or shift status.' : 'Overlap protection checks this employee’s schedule automatically.'} onClose={() => setEditing(undefined)} size="lg">
        <ShiftForm shift={editing} employees={employees} onCancel={() => setEditing(undefined)} onSaved={saved} />
      </Modal>
      <ConfirmDialog open={Boolean(deleting)} title="Delete shift?" description={`${deleting?.employee.fullName ?? 'This employee'}’s ${deleting ? formatLongDate(deleting.shiftDate) : ''} shift will be permanently removed from the schedule.`} loading={deleteBusy} onClose={() => !deleteBusy && setDeleting(null)} onConfirm={() => void confirmDelete()} />
    </div>
  );
}
