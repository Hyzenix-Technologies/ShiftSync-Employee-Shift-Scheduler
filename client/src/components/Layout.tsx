import { CalendarDays, Gauge, Menu, Users, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink } from '../lib/navigation';

const navigation = [
  { to: '/', label: 'Dashboard', icon: Gauge, end: true },
  { to: '/employees', label: 'Employees', icon: Users, end: false },
  { to: '/shifts', label: 'Shifts', icon: CalendarDays, end: false },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
      <div>
        <p className="text-[17px] font-bold tracking-tight text-white">Shift<span className="text-cyan-300">Sync</span></p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Workforce OS</p>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="px-6 py-7"><Brand /></div>
      <nav className="mt-3 flex-1 space-y-1 px-3" aria-label="Primary navigation">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-600">Workspace</p>
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            <Icon className="h-[18px] w-[18px]" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="m-4 rounded-2xl border border-cyan-300/10 bg-cyan-300/[0.035] p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-cyan-200">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" /></span>
          Live schedule
        </div>
        <p className="text-xs leading-5 text-slate-500">Overlap protection is active for every employee shift.</p>
      </div>
    </>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="min-h-screen bg-ink text-slate-200">
      <div className="app-ambient" aria-hidden="true" />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.06] bg-[#081321]/95 backdrop-blur-xl lg:flex">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden" onMouseDown={() => setMobileOpen(false)}>
          <aside className="flex h-full w-[min(82vw,280px)] flex-col border-r border-white/10 bg-[#081321]" onMouseDown={(event) => event.stopPropagation()}>
            <div className="absolute left-[min(calc(82vw-3rem),232px)] top-5">
              <button className="icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="relative lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.06] bg-ink/85 px-4 backdrop-blur-xl lg:hidden">
          <Brand />
          <button className="icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
        </header>
        <main className="mx-auto min-h-screen max-w-[1540px] px-4 py-6 sm:px-6 sm:py-8 xl:px-10">{children}</main>
      </div>
    </div>
  );
}
