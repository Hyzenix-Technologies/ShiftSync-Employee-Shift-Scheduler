import { ArrowRight, BriefcaseBusiness, CalendarCheck2, CalendarClock, Clock3, Plus, Sparkles, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { api, ApiError } from '../lib/api';
import { formatDuration, formatShiftDate, formatTime, initials } from '../lib/format';
import { Link } from '../lib/navigation';
import type { DashboardData } from '../types';
import { ErrorState, PageLoader } from '../components/States';
import { StatusBadge, TimingBadge } from '../components/ShiftVisuals';

const statConfig = [
  { key: 'totalEmployees' as const, label: 'Total employees', icon: Users, accent: 'cyan', note: 'Active team members' },
  { key: 'todayShifts' as const, label: 'Today’s shifts', icon: CalendarCheck2, accent: 'orange', note: 'Scheduled coverage' },
  { key: 'upcomingShifts' as const, label: 'Upcoming shifts', icon: CalendarClock, accent: 'violet', note: 'Ahead on the roster' },
  { key: 'weeklyHours' as const, label: 'Weekly hours', icon: Clock3, accent: 'emerald', note: 'Mon–Sun total' },
];

const accents = {
  cyan: 'border-cyan-300/15 bg-cyan-300/[0.07] text-cyan-300',
  orange: 'border-orange-300/15 bg-orange-300/[0.07] text-orange-300',
  violet: 'border-violet-300/15 bg-violet-300/[0.07] text-violet-300',
  emerald: 'border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-300',
};

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await api.dashboard());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load the dashboard');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (!data && !error) return <PageLoader label="Syncing today’s schedule" />;
  if (!data) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div>
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />Live workforce overview
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Good day, scheduler.</h1>
          <p className="mt-2 text-sm text-slate-500">{format(new Date(), 'EEEE, MMMM d')} · Your team coverage at a glance.</p>
        </div>
        <Link to="/shifts?new=1" className="button-primary"><Plus className="h-4 w-4" />Create shift</Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Schedule summary">
        {statConfig.map(({ key, label, icon: Icon, accent, note }) => (
          <article key={key} className="panel group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.1]">
            <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/[0.018] blur-sm" />
            <div className="flex items-start justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accents[accent as keyof typeof accents]}`}><Icon className="h-[18px] w-[18px]" /></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">Live</span>
            </div>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-white">{data[key]}{key === 'weeklyHours' && <span className="ml-1 text-sm font-semibold text-slate-500">hrs</span>}</p>
            <p className="mt-2 text-xs text-slate-600">{note}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div>
              <h2 className="text-base font-semibold text-white">Next on the schedule</h2>
              <p className="mt-1 text-xs text-slate-500">The next five scheduled shifts across your team</p>
            </div>
            <Link to="/shifts" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200">View all shifts <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {data.nextShifts.length ? (
            <div className="divide-y divide-white/[0.05]">
              {data.nextShifts.map((shift) => (
                <div key={shift._id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.018] sm:flex-row sm:items-center sm:px-6">
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.055] text-xs font-bold text-cyan-200">{initials(shift.employee.fullName)}</div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-100">{shift.employee.fullName}</p>
                      <p className="mt-1 truncate text-xs text-slate-500">{shift.department} · {shift.employee.jobTitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold text-slate-300">{formatShiftDate(shift.shiftDate)}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatTime(shift.startTime)} – {formatTime(shift.endTime)}</p>
                    </div>
                    <TimingBadge shift={shift} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center text-sm text-slate-500">No upcoming shifts yet.</div>
          )}
        </div>

        <aside className="panel overflow-hidden">
          <div className="panel-header">
            <div>
              <h2 className="text-base font-semibold text-white">Coverage pulse</h2>
              <p className="mt-1 text-xs text-slate-500">Operational health this week</p>
            </div>
          </div>
          <div className="p-6">
            <div className="rounded-2xl border border-orange-300/10 bg-gradient-to-br from-orange-300/[0.07] to-transparent p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-300/15 bg-orange-300/10 text-orange-300"><BriefcaseBusiness className="h-5 w-5" /></div>
                <div><p className="text-sm font-semibold text-white">Schedule protected</p><p className="mt-0.5 text-xs text-slate-500">No double-booking allowed</p></div>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-xs"><span className="text-slate-500">Today’s coverage</span><span className="font-semibold text-slate-300">{data.todayShifts} shift{data.todayShifts === 1 ? '' : 's'}</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-cyan-300" style={{ width: `${Math.min(100, data.todayShifts * 18 + 12)}%` }} /></div>
              </div>
              <div>
                <div className="mb-2 flex justify-between text-xs"><span className="text-slate-500">Weekly allocation</span><span className="font-semibold text-slate-300">{data.weeklyHours} hours</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-orange-300" style={{ width: `${Math.min(100, (data.weeklyHours / Math.max(40, data.totalEmployees * 40)) * 100)}%` }} /></div>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap gap-2">
              <StatusBadge status="Scheduled" /><StatusBadge status="Completed" /><StatusBadge status="Cancelled" />
            </div>
            {data.nextShifts[0] && <p className="mt-6 text-xs leading-5 text-slate-600">Next shift lasts <span className="text-slate-400">{formatDuration(data.nextShifts[0].durationMinutes)}</span> in {data.nextShifts[0].department}.</p>}
          </div>
        </aside>
      </section>
    </div>
  );
}
