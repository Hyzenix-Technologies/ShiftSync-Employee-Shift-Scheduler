import type { Shift, ShiftStatus } from '../types';
import { getShiftTiming } from '../lib/format';

const statusStyles: Record<ShiftStatus, string> = {
  Scheduled: 'border-cyan-300/15 bg-cyan-300/[0.07] text-cyan-200',
  Completed: 'border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-300',
  Cancelled: 'border-slate-400/15 bg-slate-400/[0.06] text-slate-400',
};

export function StatusBadge({ status }: { status: ShiftStatus }) {
  return <span className={`badge ${statusStyles[status]}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>;
}

export function TimingBadge({ shift }: { shift: Shift }) {
  const timing = getShiftTiming(shift);
  if (timing === 'current') return <span className="badge border-orange-300/20 bg-orange-300/10 text-orange-300"><span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-300 opacity-60" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-orange-300" /></span>In progress</span>;
  if (timing === 'upcoming') return <span className="badge border-violet-300/15 bg-violet-300/[0.07] text-violet-300">Upcoming</span>;
  return null;
}

export function shiftRowClass(shift: Shift) {
  const timing = getShiftTiming(shift);
  if (timing === 'current') return 'bg-orange-300/[0.035]';
  if (timing === 'upcoming') return 'bg-cyan-300/[0.018]';
  return '';
}
