import { ArrowDownUp, RotateCcw, Search } from 'lucide-react';
import {
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
  EMPLOYEE_STATUSES,
  WORK_MODES,
  type FilterState,
  type SortField,
} from '../../types/employee';

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: Partial<FilterState>) => void;
  onReset: () => void;
  totalCount: number;
  filteredCount: number;
}

export function FilterBar({
  filters,
  onChange,
  onReset,
  totalCount,
  filteredCount,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.department !== 'All' ||
    filters.status !== 'All' ||
    filters.workMode !== 'All' ||
    filters.employmentType !== 'All';

  const selectClass =
    'rounded-xl border border-white/10 bg-[#0F172A]/90 px-3 py-2 text-xs font-medium text-slate-200 outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20';

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827]/75 p-3.5 backdrop-blur-md">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Box */}
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search name, email, EMP ID, location, or skill..."
            className="w-full rounded-xl border border-white/10 bg-[#0B111E]/90 py-2 pr-3.5 pl-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Filter Selects & Sorting */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by Department"
            value={filters.department}
            onChange={(e) => onChange({ department: e.target.value })}
            className={selectClass}
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Status"
            value={filters.status}
            onChange={(e) => onChange({ status: e.target.value })}
            className={selectClass}
          >
            <option value="All">All Statuses</option>
            {EMPLOYEE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Work Mode"
            value={filters.workMode}
            onChange={(e) => onChange({ workMode: e.target.value })}
            className={selectClass}
          >
            <option value="All">All Work Modes</option>
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Employment Type"
            value={filters.employmentType}
            onChange={(e) => onChange({ employmentType: e.target.value })}
            className={selectClass}
          >
            <option value="All">All Types</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0F172A]/90 p-0.5">
            <select
              aria-label="Sort employees by"
              value={filters.sortBy}
              onChange={(e) => onChange({ sortBy: e.target.value as SortField })}
              className="bg-transparent px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none"
            >
              <option value="joiningDate" className="bg-[#0F172A]">
                Sort: Joining Date
              </option>
              <option value="baseSalaryINR" className="bg-[#0F172A]">
                Sort: Compensation (₹)
              </option>
              <option value="fullName" className="bg-[#0F172A]">
                Sort: Name
              </option>
              <option value="performanceRating" className="bg-[#0F172A]">
                Sort: Rating
              </option>
              <option value="employeeCode" className="bg-[#0F172A]">
                Sort: Employee ID
              </option>
            </select>
            <button
              type="button"
              onClick={() =>
                onChange({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' })
              }
              className="flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
              title={`Order: ${filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-indigo-400" />
              <span className="uppercase">{filters.sortOrder}</span>
            </button>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400">
        <span>
          Showing <strong className="font-mono-num text-slate-200">{filteredCount}</strong> of{' '}
          <strong className="font-mono-num text-slate-200">{totalCount}</strong> employees
        </span>
        <span className="hidden text-[11px] text-slate-500 sm:inline">
          Click any employee row to inspect compensation breakdown, edit profile, or view audit history
        </span>
      </div>
    </div>
  );
}
