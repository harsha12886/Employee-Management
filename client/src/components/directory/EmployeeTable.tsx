import { motion } from 'framer-motion';
import {
  Copy,
  Eye,
  MapPin,
  Star,
  Trash2,
  UserX,
} from 'lucide-react';
import {
  EMPLOYEE_STATUSES,
  type Employee,
  type EmployeeStatus,
} from '../../types/employee';
import {
  cn,
  formatDateIN,
  formatINR,
  getInitials,
} from '../../utils/formatters';
import { DepartmentBadge, StatusBadge, WorkModePill } from '../ui/StatusBadge';

interface EmployeeTableProps {
  employees: Employee[];
  loading: boolean;
  compensationView: 'annual' | 'monthly';
  showDeductionsPreview: boolean;
  totalPayrollINR: number;
  selectedEmployeeId: string | null;
  onSelectEmployee: (employee: Employee) => void;
  onQuickStatusChange: (employee: Employee, nextStatus: EmployeeStatus) => void;
  onDuplicateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employee: Employee) => void;
  onResetFilters: () => void;
}

export function EmployeeTable({
  employees,
  loading,
  compensationView,
  showDeductionsPreview,
  totalPayrollINR,
  selectedEmployeeId,
  onSelectEmployee,
  onQuickStatusChange,
  onDuplicateEmployee,
  onDeleteEmployee,
  onResetFilters,
}: EmployeeTableProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111827]/75 p-6 backdrop-blur-md">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl border border-white/5 bg-white/5"
            />
          ))}
        </div>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#111827]/75 px-6 py-16 text-center backdrop-blur-md">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/80 text-slate-400">
          <UserX className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-white">
          No matching workforce records
        </h3>
        <p className="mt-1 max-w-md text-xs text-slate-400">
          Try clearing active department, status, or search filters to view all employees.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-4 py-2 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]/75 shadow-2xl backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-800/90 bg-[#0D1322]/90 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3.5">Employee</th>
              <th className="px-4 py-3.5">Role & Dept</th>
              <th className="px-4 py-3.5">Work Setup</th>
              <th className="px-4 py-3.5 text-right">
                {compensationView === 'annual' ? 'Annual CTC (₹)' : 'Monthly Gross (₹)'}
              </th>
              <th className="px-4 py-3.5">Rating</th>
              <th className="px-4 py-3.5">Status (Quick Edit)</th>
              <th className="px-4 py-3.5">Skills</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {employees.map((emp, idx) => {
              const isSelected = emp.id === selectedEmployeeId;
              const compValue =
                compensationView === 'annual'
                  ? emp.baseSalaryINR
                  : emp.compensation.monthlyGross;
              const payrollShare =
                totalPayrollINR > 0 && emp.status !== 'Inactive'
                  ? ((emp.baseSalaryINR / totalPayrollINR) * 100).toFixed(1)
                  : '0.0';

              return (
                <motion.tr
                  key={emp.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.25) }}
                  onClick={() => onSelectEmployee(emp)}
                  className={cn(
                    'group cursor-pointer transition-colors hover:bg-white/[0.04]',
                    isSelected && 'bg-indigo-500/10 hover:bg-indigo-500/15'
                  )}
                >
                  {/* Employee Identity */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/25 to-slate-800 text-xs font-semibold text-indigo-200">
                        {getInitials(emp.fullName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium text-white group-hover:text-indigo-200">
                            {emp.fullName}
                          </span>
                          <span className="font-mono-num rounded border border-slate-700 bg-slate-800/80 px-1.5 py-0.2 text-[10px] font-medium text-slate-300">
                            {emp.employeeCode}
                          </span>
                        </div>
                        <p className="truncate text-xs text-slate-400">{emp.workEmail}</p>
                      </div>
                    </div>
                  </td>

                  {/* Role & Dept */}
                  <td className="px-4 py-3.5">
                    <div className="space-y-1">
                      <p className="font-medium text-slate-200">{emp.designation}</p>
                      <div className="flex items-center gap-2">
                        <DepartmentBadge department={emp.department} />
                        <span className="text-[11px] text-slate-400">
                          {emp.employmentType}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Work Mode & Location */}
                  <td className="px-4 py-3.5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-200">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>{emp.location}</span>
                        <WorkModePill mode={emp.workMode} />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Joined {formatDateIN(emp.joiningDate)}
                      </p>
                    </div>
                  </td>

                  {/* Compensation INR */}
                  <td className="px-4 py-3.5 text-right">
                    <p className="font-mono-num text-sm font-semibold text-emerald-300">
                      {formatINR(compValue)}
                    </p>
                    {showDeductionsPreview ? (
                      <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
                        Net {formatINR(emp.compensation.monthlyNetTakeHome)}/mo
                      </p>
                    ) : (
                      <p className="font-mono-num mt-0.5 text-[11px] text-slate-500">
                        {compensationView === 'annual'
                          ? `${formatINR(emp.compensation.monthlyGross)}/mo • ${payrollShare}% share`
                          : `${formatINR(emp.baseSalaryINR)} CTC • ${payrollShare}%`}
                      </p>
                    )}
                  </td>

                  {/* Rating */}
                  <td className="px-4 py-3.5">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="font-mono-num">{emp.performanceRating.toFixed(1)}</span>
                    </div>
                  </td>

                  {/* Inline Status Quick Switcher */}
                  <td
                    className="px-4 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={emp.status} />
                      <select
                        aria-label={`Quick status update for ${emp.fullName}`}
                        value={emp.status}
                        onChange={(e) =>
                          onQuickStatusChange(emp, e.target.value as EmployeeStatus)
                        }
                        className="w-5 cursor-pointer rounded border border-white/10 bg-slate-900/90 py-0.5 text-[11px] text-slate-300 opacity-60 transition hover:opacity-100 focus:opacity-100"
                        title="Change status inline (logs to audit trail)"
                      >
                        {EMPLOYEE_STATUSES.map((st) => (
                          <option key={st} value={st} className="bg-[#0F172A]">
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  {/* Skills */}
                  <td className="px-4 py-3.5">
                    <div className="flex max-w-[190px] flex-wrap gap-1">
                      {emp.skills.slice(0, 2).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-slate-700/80 bg-slate-800/70 px-1.5 py-0.5 text-[11px] text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                      {emp.skills.length > 2 && (
                        <span className="rounded-md border border-slate-700/60 bg-slate-800/40 px-1.5 py-0.5 text-[11px] text-slate-400">
                          +{emp.skills.length - 2}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Quick Actions */}
                  <td
                    className="px-4 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectEmployee(emp)}
                        className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-white/10 hover:bg-white/10 hover:text-indigo-300"
                        title="Open profile & audit drawer"
                        aria-label={`View ${emp.fullName}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateEmployee(emp)}
                        className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-white/10 hover:bg-white/10 hover:text-emerald-300"
                        title="Duplicate employee template"
                        aria-label={`Duplicate ${emp.fullName}`}
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEmployee(emp)}
                        className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-rose-500/25 hover:bg-rose-500/10 hover:text-rose-300"
                        title="Delete employee record"
                        aria-label={`Delete ${emp.fullName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
