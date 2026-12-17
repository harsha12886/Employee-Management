import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  Calendar,
  Copy,
  History,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Star,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type { Employee, EmployeeFormPayload } from '../../types/employee';
import {
  cn,
  formatDateIN,
  formatINR,
  formatTimestampIN,
  getInitials,
} from '../../utils/formatters';
import { validateEmployeeForm } from '../../utils/validation';
import { EmployeeFormFields } from '../forms/EmployeeFormFields';
import { DepartmentBadge, StatusBadge, WorkModePill } from '../ui/StatusBadge';

type DrawerTab = 'overview' | 'edit' | 'audit';

interface EmployeeDetailDrawerProps {
  employee: Employee | null;
  totalPayrollINR: number;
  onClose: () => void;
  onUpdate: (id: string, payload: Partial<EmployeeFormPayload>) => Promise<void>;
  onDuplicate: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

const toFormPayload = (emp: Employee): EmployeeFormPayload => ({
  employeeCode: emp.employeeCode,
  fullName: emp.fullName,
  workEmail: emp.workEmail,
  phone: emp.phone,
  department: emp.department,
  designation: emp.designation,
  employmentType: emp.employmentType,
  workMode: emp.workMode,
  location: emp.location,
  baseSalaryINR: emp.baseSalaryINR,
  performanceRating: emp.performanceRating,
  joiningDate: emp.joiningDate,
  status: emp.status,
  skills: [...emp.skills],
  reportingManager: emp.reportingManager,
  auditNote: '',
});

export function EmployeeDetailDrawer({
  employee,
  totalPayrollINR,
  onClose,
  onUpdate,
  onDuplicate,
  onDelete,
}: EmployeeDetailDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('overview');
  const [formValues, setFormValues] = useState<EmployeeFormPayload | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Quick Compensation Revision state
  const [quickCTC, setQuickCTC] = useState<string>('');
  const [quickNote, setQuickNote] = useState<string>('');
  const [quickSaving, setQuickSaving] = useState(false);

  useEffect(() => {
    if (employee) {
      setFormValues(toFormPayload(employee));
      setQuickCTC(String(employee.baseSalaryINR));
      setQuickNote('');
      setErrors({});
      setServerError(null);
      setTab('overview');
    }
  }, [employee?.id, employee?.updatedAt, employee?.baseSalaryINR, employee?.status]);

  const handlePatch = (patch: Partial<EmployeeFormPayload>) => {
    setFormValues((prev) => (prev ? { ...prev, ...patch } : prev));
    const keys = Object.keys(patch);
    if (keys.length > 0) {
      setErrors((prev) => {
        const next = { ...prev };
        for (const k of keys) delete next[k];
        return next;
      });
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee || !formValues) return;
    setServerError(null);

    const validationErrors = validateEmployeeForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      await onUpdate(employee.id, formValues);
      setTab('overview');
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: Record<string, string> };
      if (apiErr.errors) setErrors(apiErr.errors);
      setServerError(apiErr.message || 'Failed to update employee profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickCompensationRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee) return;
    const nextCTC = Math.round(Number(quickCTC));
    if (!Number.isFinite(nextCTC) || nextCTC <= 0) return;

    setQuickSaving(true);
    try {
      await onUpdate(employee.id, {
        baseSalaryINR: nextCTC,
        auditNote: quickNote.trim() || undefined,
      });
      setQuickNote('');
    } finally {
      setQuickSaving(false);
    }
  };

  const payrollShare =
    employee && totalPayrollINR > 0 && employee.status !== 'Inactive'
      ? ((employee.baseSalaryINR / totalPayrollINR) * 100).toFixed(1)
      : '0.0';

  const quickCTCNum = Number(quickCTC) || 0;
  const quickDeltaPct =
    employee && employee.baseSalaryINR > 0 && quickCTCNum > 0
      ? (((quickCTCNum - employee.baseSalaryINR) / employee.baseSalaryINR) * 100).toFixed(1)
      : '0.0';

  return (
    <AnimatePresence>
      {employee && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-white/15 bg-[#0B111E]/95 shadow-2xl backdrop-blur-2xl"
          >
            {/* Drawer Header */}
            <div className="border-b border-slate-800/90 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/30 bg-gradient-to-br from-indigo-500/30 to-emerald-500/15 text-base font-bold text-indigo-100">
                    {getInitials(employee.fullName)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-white">
                        {employee.fullName}
                      </h2>
                      <span className="font-mono-num rounded-md border border-slate-700 bg-slate-800/90 px-2 py-0.5 text-xs font-medium text-slate-300">
                        {employee.employeeCode}
                      </span>
                      <StatusBadge status={employee.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {employee.designation} •{' '}
                      <span className="text-slate-300">{employee.department}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDuplicate(employee)}
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-emerald-300"
                    title="Duplicate employee"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(employee)}
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:border-rose-500/30 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Delete employee"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                    aria-label="Close drawer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Navigation Tabs */}
              <div className="mt-4 flex gap-1 rounded-xl border border-white/10 bg-[#111827]/90 p-1">
                {(
                  [
                    { id: 'overview', label: 'Profile & Compensation', icon: IndianRupee },
                    { id: 'edit', label: 'Edit Record', icon: Pencil },
                    {
                      id: 'audit',
                      label: `Audit Trail (${employee.auditTrail.length})`,
                      icon: History,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={cn(
                        'relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
                        active
                          ? 'bg-indigo-500/20 text-white shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tab === 'overview' && (
                <div className="space-y-5">
                  {/* Compensation & Payroll Card */}
                  <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.08] via-[#111827] to-[#111827] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                          Compensation Structure (INR)
                        </p>
                        <p className="font-mono-num mt-1 text-2xl font-bold text-white">
                          {formatINR(employee.compensation.annualCTC)}
                          <span className="ml-1.5 text-xs font-normal text-slate-400">
                            / annum CTC
                          </span>
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-right">
                        <p className="text-[10px] uppercase tracking-wider text-slate-400">
                          Org Payroll Share
                        </p>
                        <p className="font-mono-num text-sm font-semibold text-indigo-300">
                          {payrollShare}%
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-white/10 bg-[#0B111E]/80 p-3">
                        <p className="text-[11px] text-slate-400">Monthly Gross</p>
                        <p className="font-mono-num mt-0.5 text-sm font-semibold text-emerald-300">
                          {formatINR(employee.compensation.monthlyGross)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0B111E]/80 p-3">
                        <p className="text-[11px] text-slate-400">Basic (50%)</p>
                        <p className="font-mono-num mt-0.5 text-sm font-medium text-slate-200">
                          {formatINR(employee.compensation.basicMonthly)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0B111E]/80 p-3">
                        <p className="text-[11px] text-slate-400">HRA + Allowances</p>
                        <p className="font-mono-num mt-0.5 text-sm font-medium text-slate-200">
                          {formatINR(
                            employee.compensation.hraMonthly +
                              employee.compensation.specialAllowanceMonthly
                          )}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0B111E]/80 p-3">
                        <p className="text-[11px] text-slate-400">EPF (12% Basic)</p>
                        <p className="font-mono-num mt-0.5 text-sm font-medium text-amber-300">
                          -{formatINR(employee.compensation.employeePFMonthly)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#0B111E]/80 p-3">
                        <p className="text-[11px] text-slate-400">Est. TDS + PT</p>
                        <p className="font-mono-num mt-0.5 text-sm font-medium text-amber-300">
                          -
                          {formatINR(
                            employee.compensation.monthlyTDS +
                              employee.compensation.professionalTaxMonthly
                          )}
                        </p>
                      </div>
                      <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3">
                        <p className="text-[11px] text-cyan-200">Est. Monthly Net</p>
                        <p className="font-mono-num mt-0.5 text-sm font-bold text-cyan-300">
                          {formatINR(employee.compensation.monthlyNetTakeHome)}
                        </p>
                      </div>
                    </div>

                    {/* Quick Compensation Adjustment */}
                    <form
                      onSubmit={handleQuickCompensationRevision}
                      className="mt-4 rounded-xl border border-white/10 bg-[#0B111E]/85 p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-200">
                          Quick Compensation Revision (Auto-Audited)
                        </span>
                        {quickCTCNum !== employee.baseSalaryINR && quickCTCNum > 0 && (
                          <span
                            className={cn(
                              'font-mono-num text-xs font-semibold',
                              quickCTCNum > employee.baseSalaryINR
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            )}
                          >
                            {quickCTCNum > employee.baseSalaryINR ? '+' : ''}
                            {quickDeltaPct}%
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="number"
                          min={1}
                          step={10000}
                          value={quickCTC}
                          onChange={(e) => setQuickCTC(e.target.value)}
                          placeholder="New Annual CTC (₹)"
                          className="font-mono-num rounded-lg border border-white/10 bg-[#111827] px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-500/50"
                        />
                        <input
                          type="text"
                          value={quickNote}
                          onChange={(e) => setQuickNote(e.target.value)}
                          placeholder="Reason (e.g. Q4 Appraisal)"
                          className="rounded-lg border border-white/10 bg-[#111827] px-2.5 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500/50"
                        />
                        <button
                          type="submit"
                          disabled={
                            quickSaving ||
                            quickCTCNum <= 0 ||
                            quickCTCNum === employee.baseSalaryINR
                          }
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          {quickSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                          Apply Revision
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Reporting & Contact Metadata */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#111827]/75 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Contact & Location
                      </p>
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <Mail className="h-3.5 w-3.5 text-indigo-400" />
                          <span className="truncate">{employee.workEmail}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <Phone className="h-3.5 w-3.5 text-indigo-400" />
                          <span className="font-mono-num">{employee.phone}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                          <span>{employee.location}</span>
                          <WorkModePill mode={employee.workMode} />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#111827]/75 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Reporting & Tenure
                      </p>
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Reports to: {employee.reportingManager}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <Briefcase className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{employee.employmentType}</span>
                          <DepartmentBadge department={employee.department} />
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                            Joined {formatDateIN(employee.joiningDate)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-amber-300">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            <span className="font-mono-num">
                              {employee.performanceRating.toFixed(1)}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Skills Matrix */}
                  <div className="rounded-2xl border border-white/10 bg-[#111827]/75 p-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Skills & Domain Competencies
                      </p>
                      <button
                        type="button"
                        onClick={() => setTab('edit')}
                        className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                      >
                        Edit Skills
                      </button>
                    </div>
                    {employee.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {employee.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No skills recorded yet.</p>
                    )}
                  </div>
                </div>
              )}

              {tab === 'edit' && formValues && (
                <form onSubmit={handleSaveEdit} className="space-y-4">
                  {serverError && (
                    <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200">
                      {serverError}
                    </div>
                  )}
                  <EmployeeFormFields
                    values={formValues}
                    errors={errors}
                    onChange={handlePatch}
                    showAuditNote
                    isEdit
                  />
                  <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
                    <button
                      type="button"
                      onClick={() => setTab('overview')}
                      className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-gradient-to-r from-indigo-600 to-indigo-500 px-5 py-2 text-xs font-semibold text-white transition hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-60"
                    >
                      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Save Profile Changes
                    </button>
                  </div>
                </form>
              )}

              {tab === 'audit' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827]/75 px-3.5 py-2.5 text-xs text-slate-300">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span>
                      Every onboarding, salary revision, role change, and status update is automatically logged.
                    </span>
                  </div>

                  {employee.auditTrail.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-500">
                      No audit events logged yet.
                    </p>
                  ) : (
                    <div className="relative ml-2.5 space-y-4 border-l border-slate-800 pl-5">
                      {employee.auditTrail.map((entry) => (
                        <div
                          key={entry.id}
                          className="relative rounded-xl border border-white/10 bg-[#111827]/75 p-3.5"
                        >
                          <span className="absolute top-4 -left-[25px] h-2.5 w-2.5 rounded-full border-2 border-[#0B111E] bg-indigo-400" />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">
                              {entry.action}
                            </span>
                            <span className="font-mono-num text-[11px] text-slate-400">
                              {formatTimestampIN(entry.timestamp)}
                            </span>
                          </div>
                          {(entry.previousValue || entry.newValue) && (
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                              {entry.previousValue && (
                                <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-400 line-through">
                                  {entry.previousValue}
                                </span>
                              )}
                              {entry.previousValue && entry.newValue && (
                                <span className="text-slate-500">→</span>
                              )}
                              {entry.newValue && (
                                <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-300">
                                  {entry.newValue}
                                </span>
                              )}
                            </div>
                          )}
                          {entry.note && (
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                              {entry.note}
                            </p>
                          )}
                          <p className="mt-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                            Recorded by {entry.actor}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
