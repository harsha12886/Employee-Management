import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Building2,
  IndianRupee,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  DepartmentBreakdownItem,
  Employee,
  EmploymentTypeBreakdownItem,
  WorkModeBreakdownItem,
  WorkforceSummary,
} from '../../types/employee';
import { cn, formatCompactINR, formatINR } from '../../utils/formatters';
import { StatusBadge } from '../ui/StatusBadge';

interface PayrollAnalyticsViewProps {
  employees: Employee[];
  summary: WorkforceSummary;
  departmentBreakdown: DepartmentBreakdownItem[];
  workModeBreakdown: WorkModeBreakdownItem[];
  employmentTypeBreakdown: EmploymentTypeBreakdownItem[];
  compensationView: 'annual' | 'monthly';
  onSelectEmployee: (employee: Employee) => void;
}

const DEPT_COLORS: Record<string, string> = {
  Engineering: '#6366F1',
  Product: '#06B6D4',
  Design: '#D946EF',
  'Sales & Growth': '#10B981',
  Operations: '#F59E0B',
  'Finance & Legal': '#38BDF8',
};

const WORK_MODE_COLORS: Record<string, string> = {
  Hybrid: '#6366F1',
  Remote: '#10B981',
  'On-Site': '#F59E0B',
};

export function PayrollAnalyticsView({
  employees,
  summary,
  departmentBreakdown,
  workModeBreakdown,
  employmentTypeBreakdown,
  compensationView,
  onSelectEmployee,
}: PayrollAnalyticsViewProps) {
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);
  const [hoveredMode, setHoveredMode] = useState<string | null>(null);

  const maxHeadcount = Math.max(1, ...departmentBreakdown.map((d) => d.headcount));
  const maxPayroll = Math.max(
    1,
    ...departmentBreakdown.map((d) =>
      compensationView === 'monthly' ? d.monthlyPayrollINR : d.annualPayrollINR
    )
  );

  // SVG Donut Calculations for Work Mode
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;
  const donutSegments = workModeBreakdown.map((item) => {
    const fraction = summary.totalHeadcount > 0 ? item.count / summary.totalHeadcount : 0;
    const strokeLength = fraction * circumference;
    const seg = {
      ...item,
      strokeLength,
      dashOffset: -cumulativeOffset,
      color: WORK_MODE_COLORS[item.mode] || '#6366F1',
    };
    cumulativeOffset += strokeLength;
    return seg;
  });

  const watchList = employees.filter(
    (e) => e.status === 'On Notice' || e.status === 'On Leave'
  );

  const kpis = [
    {
      label: 'Total Headcount',
      value: String(summary.totalHeadcount),
      meta: `${departmentBreakdown.filter((d) => d.headcount > 0).length} active departments`,
      icon: Users,
      tone: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/25',
    },
    {
      label: 'Active Workforce',
      value: `${summary.activeCount}`,
      meta: `${summary.activeRatePercent}% active deployment`,
      icon: UserCheck,
      tone: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25',
    },
    {
      label: 'Monthly Payroll Outflow',
      value: formatINR(summary.monthlyPayrollOutflowINR),
      meta: `Annual: ${formatCompactINR(summary.totalAnnualPayrollINR)}`,
      icon: IndianRupee,
      tone: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/25',
    },
    {
      label:
        compensationView === 'monthly'
          ? 'Average Monthly Gross'
          : 'Average Annual CTC',
      value: formatINR(
        compensationView === 'monthly'
          ? summary.averageMonthlyGrossINR
          : summary.averageAnnualCTCINR
      ),
      meta: `Org avg rating: ${summary.averageRating.toFixed(2)} / 5.0`,
      icon: TrendingUp,
      tone: 'text-violet-400 bg-violet-500/15 border-violet-500/25',
    },
    {
      label: 'Attrition / Notice Watch',
      value: String(summary.onNoticeCount + summary.onLeaveCount),
      meta: `${summary.onNoticeCount} On Notice • ${summary.onLeaveCount} On Leave`,
      icon: AlertTriangle,
      tone: 'text-amber-400 bg-amber-500/15 border-amber-500/25',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 5 Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              className="rounded-2xl border border-white/10 bg-[#111827]/75 p-4 backdrop-blur-md transition hover:border-slate-600/80"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-400">{kpi.label}</p>
                  <p className="font-mono-num mt-1.5 truncate text-xl font-bold text-white">
                    {kpi.value}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-slate-400">{kpi.meta}</p>
                </div>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${kpi.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row 1: Payroll Distribution & Headcount by Department SVG */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Payroll Distribution by Department (INR) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-white/10 bg-[#111827]/75 p-5 backdrop-blur-md xl:col-span-7"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <IndianRupee className="h-4 w-4 text-emerald-400" />
                Payroll Distribution by Department (₹)
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {compensationView === 'monthly'
                  ? 'Monthly gross outflow and payroll share across active departments'
                  : 'Annualized CTC commitment and payroll share across active departments'}
              </p>
            </div>
            <span className="font-mono-num rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
              {formatCompactINR(
                compensationView === 'monthly'
                  ? summary.monthlyPayrollOutflowINR
                  : summary.totalAnnualPayrollINR
              )}
            </span>
          </div>

          <div className="space-y-3.5">
            {departmentBreakdown.map((item) => {
              const amount =
                compensationView === 'monthly'
                  ? item.monthlyPayrollINR
                  : item.annualPayrollINR;
              const widthPct = maxPayroll > 0 ? (amount / maxPayroll) * 100 : 0;
              const color = DEPT_COLORS[item.department] || '#6366F1';

              return (
                <div
                  key={item.department}
                  onMouseEnter={() => setHoveredDept(item.department)}
                  onMouseLeave={() => setHoveredDept(null)}
                  className={cn(
                    'rounded-xl border border-transparent p-2 transition',
                    hoveredDept === item.department && 'border-white/10 bg-white/[0.03]'
                  )}
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-medium text-slate-200">
                        {item.department}
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        ({item.headcount} {item.headcount === 1 ? 'member' : 'members'})
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-[11px] text-slate-400">
                        Avg {formatCompactINR(item.averageCTCINR)}
                      </span>
                      <span className="font-mono-num font-semibold text-white">
                        {formatINR(amount)}
                      </span>
                      <span className="font-mono-num w-11 text-right text-[11px] font-medium text-emerald-300">
                        {item.sharePercent}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(widthPct, item.headcount > 0 ? 4 : 0)}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${color}, ${color}aa)`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Headcount by Department SVG Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.06 }}
          className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111827]/75 p-5 backdrop-blur-md xl:col-span-5"
        >
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Building2 className="h-4 w-4 text-indigo-400" />
              Headcount by Department
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Live departmental distribution across {summary.totalHeadcount} total records
            </p>
          </div>

          <div className="mt-4 w-full">
            <svg
              viewBox="0 0 460 220"
              className="h-56 w-full overflow-visible"
              role="img"
              aria-label="Headcount by department bar chart"
            >
              {/* Horizontal reference lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                const y = 175 - step * 140;
                return (
                  <g key={step}>
                    <line
                      x1="28"
                      y1={y}
                      x2="445"
                      y2={y}
                      stroke="rgba(148, 163, 184, 0.12)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="18"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px]"
                    >
                      {Math.round(maxHeadcount * step)}
                    </text>
                  </g>
                );
              })}

              {departmentBreakdown.map((item, i) => {
                const barWidth = 38;
                const gap = 30;
                const x = 42 + i * (barWidth + gap);
                const barHeight =
                  maxHeadcount > 0 ? (item.headcount / maxHeadcount) * 140 : 0;
                const y = 175 - barHeight;
                const color = DEPT_COLORS[item.department] || '#6366F1';
                const shortLabel = item.department.split(' ')[0];
                const isHovered = hoveredDept === item.department;

                return (
                  <g
                    key={item.department}
                    onMouseEnter={() => setHoveredDept(item.department)}
                    onMouseLeave={() => setHoveredDept(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(barHeight, 2)}
                      rx="7"
                      fill={color}
                      opacity={hoveredDept && !isHovered ? 0.45 : 0.92}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 7}
                      textAnchor="middle"
                      className="fill-slate-100 text-[11px] font-semibold"
                    >
                      {item.headcount}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="196"
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px]"
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2: Work Mode Donut, Employment Types, & Notice/Leave Watch */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Work Mode SVG Donut */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.08 }}
          className="rounded-2xl border border-white/10 bg-[#111827]/75 p-5 backdrop-blur-md"
        >
          <h3 className="text-sm font-semibold text-white">Work Mode Split</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Hybrid, Remote & On-Site footprint
          </p>

          <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(148,163,184,0.12)"
                  strokeWidth="16"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.mode}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredMode === seg.mode ? '19' : '16'}
                    strokeDasharray={`${seg.strokeLength} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredMode(seg.mode)}
                    onMouseLeave={() => setHoveredMode(null)}
                  />
                ))}
              </svg>
              <div className="absolute text-center">
                <p className="font-mono-num text-xl font-bold text-white">
                  {summary.totalHeadcount}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  Total
                </p>
              </div>
            </div>

            <div className="w-full space-y-2.5">
              {workModeBreakdown.map((item) => (
                <div
                  key={item.mode}
                  onMouseEnter={() => setHoveredMode(item.mode)}
                  onMouseLeave={() => setHoveredMode(null)}
                  className={cn(
                    'flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-xs transition',
                    hoveredMode === item.mode && 'border-white/20 bg-white/[0.07]'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: WORK_MODE_COLORS[item.mode] || '#6366F1',
                      }}
                    />
                    <span className="font-medium text-slate-200">{item.mode}</span>
                  </div>
                  <div className="font-mono-num text-right">
                    <span className="font-semibold text-white">{item.count}</span>
                    <span className="ml-1.5 text-slate-400">({item.percent}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Employment Type Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="rounded-2xl border border-white/10 bg-[#111827]/75 p-5 backdrop-blur-md"
        >
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Briefcase className="h-4 w-4 text-cyan-400" />
            Employment Classification
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Full-Time vs Contract & Consultant mix
          </p>

          <div className="mt-5 space-y-4">
            {employmentTypeBreakdown.map((item) => (
              <div key={item.type} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{item.type}</span>
                  <span className="font-mono-num text-slate-300">
                    {item.count} ({item.percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      item.type === 'Full-Time' && 'bg-indigo-500',
                      item.type === 'Contract' && 'bg-cyan-500',
                      item.type === 'Consultant' && 'bg-emerald-500'
                    )}
                    style={{ width: `${Math.max(item.percent, item.count > 0 ? 5 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-white/10 bg-[#0B111E]/85 p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
              <Award className="h-4 w-4 text-amber-400" />
              <span>Performance Benchmark</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Organization-wide average rating is{' '}
              <strong className="font-mono-num text-amber-300">
                {summary.averageRating.toFixed(2)} / 5.0
              </strong>
              .
            </p>
          </div>
        </motion.div>

        {/* Notice & Leave Watchlist */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.12 }}
          className="rounded-2xl border border-white/10 bg-[#111827]/75 p-5 backdrop-blur-md"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Attrition & Leave Watch
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Employees currently On Notice or On Leave
              </p>
            </div>
            <span className="font-mono-num rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-300">
              {watchList.length}
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {watchList.length === 0 ? (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                Zero employees currently on notice or leave. Full workforce capacity active.
              </div>
            ) : (
              watchList.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => onSelectEmployee(emp)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B111E]/80 p-3 text-left transition hover:border-indigo-500/40 hover:bg-white/[0.04]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-xs font-semibold text-white">
                        {emp.fullName}
                      </span>
                      <span className="font-mono-num text-[10px] text-slate-400">
                        {emp.employeeCode}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {emp.designation} • {emp.department}
                    </p>
                  </div>
                  <StatusBadge status={emp.status} />
                </button>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
