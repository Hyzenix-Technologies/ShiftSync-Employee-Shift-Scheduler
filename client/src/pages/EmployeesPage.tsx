import { Mail, Pencil, Phone, Plus, Search, Trash2, UserRoundPlus, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmployeeForm } from '../components/EmployeeForm';
import { Modal } from '../components/Modal';
import { EmptyState, ErrorState, PageLoader } from '../components/States';
import { useToast } from '../components/Toast';
import { ApiError, api } from '../lib/api';
import { initials } from '../lib/format';
import type { Employee } from '../types';

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Employee | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Employee | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try { setEmployees(await api.employees.list()); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Unable to load employees'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const visibleEmployees = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return employees;
    return employees.filter((employee) => [employee.fullName, employee.email, employee.department, employee.jobTitle].some((value) => value.toLowerCase().includes(query)));
  }, [employees, search]);

  const saved = (employee: Employee) => {
    setEmployees((current) => {
      const exists = current.some((item) => item._id === employee._id);
      return (exists ? current.map((item) => item._id === employee._id ? employee : item) : [...current, employee]).sort((a, b) => a.fullName.localeCompare(b.fullName));
    });
    showToast(editing ? 'Employee details updated' : 'Employee added to the team');
    setEditing(undefined);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const result = await api.employees.remove(deleting._id);
      setEmployees((current) => current.filter((employee) => employee._id !== deleting._id));
      showToast(result.deletedShifts ? `Employee and ${result.deletedShifts} related shift${result.deletedShifts === 1 ? '' : 's'} deleted` : 'Employee deleted');
      setDeleting(null);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to delete employee', 'error');
    } finally { setDeleteBusy(false); }
  };

  if (loading) return <PageLoader label="Loading your team" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div>
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-cyan-300"><Users className="h-3.5 w-3.5" />Team directory</div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Employees</h1>
          <p className="mt-2 text-sm text-slate-500">Keep team details and departments in one place.</p>
        </div>
        <button className="button-primary" onClick={() => setEditing(null)}><Plus className="h-4 w-4" />Add employee</button>
      </header>

      <section className="panel overflow-hidden">
        <div className="panel-header">
          <div>
            <h2 className="text-sm font-semibold text-white">All employees <span className="ml-1 text-slate-600">{employees.length}</span></h2>
            <p className="mt-1 text-xs text-slate-500">Search and manage your active team</p>
          </div>
          <label className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
            <input className="input pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees…" aria-label="Search employees" />
          </label>
        </div>

        {visibleEmployees.length ? (
          <div className="table-shell">
            <table className="data-table">
              <thead><tr><th>Employee</th><th>Contact</th><th>Department</th><th>Role</th><th className="w-24">Actions</th></tr></thead>
              <tbody>
                {visibleEmployees.map((employee) => (
                  <tr key={employee._id}>
                    <td><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.055] text-xs font-bold text-cyan-200">{initials(employee.fullName)}</div><div><p className="font-semibold text-slate-100">{employee.fullName}</p><p className="mt-1 text-xs text-slate-600">Active employee</p></div></div></td>
                    <td><div className="space-y-1.5"><a href={`mailto:${employee.email}`} className="flex items-center gap-2 text-xs text-slate-400 transition hover:text-cyan-300"><Mail className="h-3.5 w-3.5" />{employee.email}</a><a href={`tel:${employee.phone}`} className="flex items-center gap-2 text-xs text-slate-500 transition hover:text-cyan-300"><Phone className="h-3.5 w-3.5" />{employee.phone}</a></div></td>
                    <td><span className="badge border-white/[0.08] bg-white/[0.035] text-slate-300">{employee.department}</span></td>
                    <td className="text-slate-400">{employee.jobTitle}</td>
                    <td><div className="flex items-center gap-1"><button className="icon-button" onClick={() => setEditing(employee)} aria-label={`Edit ${employee.fullName}`}><Pencil className="h-4 w-4" /></button><button className="icon-button hover:!text-red-300" onClick={() => setDeleting(employee)} aria-label={`Delete ${employee.fullName}`}><Trash2 className="h-4 w-4" /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={search ? Search : UserRoundPlus} title={search ? 'No matching employees' : 'Build your team'} description={search ? 'Try a different name, email, department, or job title.' : 'Add your first employee to begin scheduling shifts.'} action={!search ? <button className="button-primary" onClick={() => setEditing(null)}><Plus className="h-4 w-4" />Add employee</button> : undefined} />
        )}
      </section>

      <Modal open={editing !== undefined} title={editing ? 'Edit employee' : 'Add employee'} subtitle={editing ? 'Update this team member’s information.' : 'Add a new person to your scheduling roster.'} onClose={() => setEditing(undefined)}>
        <EmployeeForm employee={editing} onCancel={() => setEditing(undefined)} onSaved={saved} />
      </Modal>
      <ConfirmDialog open={Boolean(deleting)} title="Delete employee?" description={`${deleting?.fullName ?? 'This employee'} will be permanently removed. Any shifts assigned to them will also be deleted.`} loading={deleteBusy} onClose={() => !deleteBusy && setDeleting(null)} onConfirm={() => void confirmDelete()} />
    </div>
  );
}
