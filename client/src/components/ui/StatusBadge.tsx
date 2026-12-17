import type { Department, EmployeeStatus, WorkMode } from '../../types/employee';
import { cn } from '../../utils/formatters';

export function StatusBadge({ status }: { status: EmployeeStatus }) {
  const styles: Record<EmployeeStatus, { pill: string; dot: string }> = {
    Active: {
      pill: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
      dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]',
    },
    'On Notice': {
      pill: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      dot: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]',
    },
    'On Leave': {
      pill: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
      dot: 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.7)]',
    },
    Inactive: {
      pill: 'border-slate-600/40 bg-slate-700/25 text-slate-400',
      dot: 'bg-slate-400',
    },
  };

  const current = styles[status] || styles.Active;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide',
        current.pill
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', current.dot)} />
      {status}
    </span>
  );
}

export function DepartmentBadge({ department }: { department: Department }) {
  const map: Record<Department, string> = {
    Engineering: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-300',
    Product: 'border-cyan-500/25 bg-cyan-500/10 text-cyan-300',
    Design: 'border-fuchsia-500/25 bg-fuchsia-500/10 text-fuchsia-300',
    'Sales & Growth': 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
    Operations: 'border-amber-500/25 bg-amber-500/10 text-amber-300',
    'Finance & Legal': 'border-sky-500/25 bg-sky-500/10 text-sky-300',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium',
        map[department] || 'border-slate-700 bg-slate-800/70 text-slate-300'
      )}
    >
      {department}
    </span>
  );
}

export function WorkModePill({ mode }: { mode: WorkMode }) {
  const map: Record<WorkMode, string> = {
    Hybrid: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/20',
    Remote: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
    'On-Site': 'text-amber-300 bg-amber-500/10 border-amber-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium',
        map[mode]
      )}
    >
      {mode}
    </span>
  );
}
