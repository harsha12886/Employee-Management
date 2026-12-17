import React, { useMemo, useState } from 'react';
import { IndianRupee, Plus, X } from 'lucide-react';
import {
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
  EMPLOYEE_STATUSES,
  WORK_MODES,
  type EmployeeFormPayload,
} from '../../types/employee';
import {
  calculateCompensationBreakdown,
  cn,
  formatINR,
} from '../../utils/formatters';

interface EmployeeFormFieldsProps {
  values: EmployeeFormPayload;
  errors: Record<string, string>;
  onChange: (patch: Partial<EmployeeFormPayload>) => void;
  showAuditNote?: boolean;
  isEdit?: boolean;
}

export function EmployeeFormFields({
  values,
  errors,
  onChange,
  showAuditNote = false,
  isEdit = false,
}: EmployeeFormFieldsProps) {
  const [skillInput, setSkillInput] = useState('');
  const [salaryBasis, setSalaryBasis] = useState<'annual' | 'monthly'>('annual');

  const displaySalaryValue = useMemo(() => {
    const annual = Number(values.baseSalaryINR) || 0;
    if (annual <= 0) return '';
    return salaryBasis === 'annual' ? String(annual) : String(Math.round(annual / 12));
  }, [values.baseSalaryINR, salaryBasis]);

  const handleSalaryInputChange = (raw: string) => {
    if (raw.trim() === '') {
      onChange({ baseSalaryINR: 0 });
      return;
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    const annual = salaryBasis === 'annual' ? Math.round(num) : Math.round(num * 12);
    onChange({ baseSalaryINR: annual });
  };

  const breakdown = useMemo(
    () =>
      calculateCompensationBreakdown(
        Number(values.baseSalaryINR) || 0,
        values.employmentType
      ),
    [values.baseSalaryINR, values.employmentType]
  );

  const handleAddSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    const exists = values.skills.some(
      (s) => s.toLowerCase() === clean.toLowerCase()
    );
    if (!exists) {
      onChange({ skills: [...values.skills, clean] });
    }
    setSkillInput('');
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const removeSkill = (skill: string) => {
    onChange({ skills: values.skills.filter((s) => s !== skill) });
  };

  const inputClass = (field: string) =>
    cn(
      'w-full rounded-xl border bg-[#0B111E]/95 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition',
      errors[field]
        ? 'border-rose-500/70 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20'
        : 'border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20'
    );

  const labelClass = 'mb-1.5 block text-xs font-medium text-slate-300';

  return (
    <div className="space-y-5">
      {/* Identity */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>
            Employee ID <span className="text-slate-500">(optional auto-ID)</span>
          </label>
          <input
            type="text"
            value={values.employeeCode || ''}
            onChange={(e) => onChange({ employeeCode: e.target.value.toUpperCase() })}
            placeholder="Auto-generated e.g. EMP-1009"
            className={cn(inputClass('employeeCode'), 'font-mono-num uppercase')}
          />
          {errors.employeeCode && (
            <p className="mt-1 text-xs text-rose-400">{errors.employeeCode}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Full Name *</label>
          <input
            type="text"
            value={values.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            placeholder="e.g. Meenakshi Sundaram"
            className={inputClass('fullName')}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-400">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Work Email *</label>
          <input
            type="email"
            value={values.workEmail}
            onChange={(e) => onChange({ workEmail: e.target.value })}
            placeholder="name@vanguardhr.in"
            className={inputClass('workEmail')}
          />
          {errors.workEmail && (
            <p className="mt-1 text-xs text-rose-400">{errors.workEmail}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Phone Number *</label>
          <input
            type="text"
            value={values.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder="+91 98450 11234"
            className={inputClass('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Role & Organizational Structure */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Department *</label>
          <select
            value={values.department}
            onChange={(e) =>
              onChange({ department: e.target.value as EmployeeFormPayload['department'] })
            }
            className={inputClass('department')}
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept} className="bg-[#0F172A]">
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Designation / Role *</label>
          <input
            type="text"
            value={values.designation}
            onChange={(e) => onChange({ designation: e.target.value })}
            placeholder="e.g. Senior Backend Engineer"
            className={inputClass('designation')}
          />
          {errors.designation && (
            <p className="mt-1 text-xs text-rose-400">{errors.designation}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Reporting Manager *</label>
          <input
            type="text"
            value={values.reportingManager}
            onChange={(e) => onChange({ reportingManager: e.target.value })}
            placeholder="e.g. Aarav Sharma"
            className={inputClass('reportingManager')}
          />
          {errors.reportingManager && (
            <p className="mt-1 text-xs text-rose-400">{errors.reportingManager}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Location *</label>
          <input
            type="text"
            value={values.location}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="e.g. Bengaluru, Hyderabad, Remote"
            className={inputClass('location')}
          />
          {errors.location && (
            <p className="mt-1 text-xs text-rose-400">{errors.location}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Employment Type *</label>
          <select
            value={values.employmentType}
            onChange={(e) =>
              onChange({
                employmentType: e.target.value as EmployeeFormPayload['employmentType'],
              })
            }
            className={inputClass('employmentType')}
          >
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t} className="bg-[#0F172A]">
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Work Mode *</label>
          <select
            value={values.workMode}
            onChange={(e) =>
              onChange({ workMode: e.target.value as EmployeeFormPayload['workMode'] })
            }
            className={inputClass('workMode')}
          >
            {WORK_MODES.map((m) => (
              <option key={m} value={m} className="bg-[#0F172A]">
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Compensation INR Modeling */}
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              INR Compensation Modeling
            </span>
          </div>

          <div className="flex items-center rounded-lg border border-white/10 bg-[#0B111E] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setSalaryBasis('annual')}
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition',
                salaryBasis === 'annual'
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              Enter Annual CTC
            </button>
            <button
              type="button"
              onClick={() => setSalaryBasis('monthly')}
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition',
                salaryBasis === 'monthly'
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              Enter Monthly Gross
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>
              {salaryBasis === 'annual' ? 'Annual CTC (₹) *' : 'Monthly Gross (₹) *'}
            </label>
            <input
              type="number"
              min={1}
              step={1000}
              value={displaySalaryValue}
              onChange={(e) => handleSalaryInputChange(e.target.value)}
              placeholder={salaryBasis === 'annual' ? '1800000' : '150000'}
              className={cn(inputClass('baseSalaryINR'), 'font-mono-num')}
            />
            {errors.baseSalaryINR && (
              <p className="mt-1 text-xs text-rose-400">{errors.baseSalaryINR}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Performance Rating (1.0–5.0)</label>
            <input
              type="number"
              min={1}
              max={5}
              step={0.1}
              value={values.performanceRating}
              onChange={(e) =>
                onChange({ performanceRating: Number(e.target.value) })
              }
              className={cn(inputClass('performanceRating'), 'font-mono-num')}
            />
            {errors.performanceRating && (
              <p className="mt-1 text-xs text-rose-400">{errors.performanceRating}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Joining Date *</label>
            <input
              type="date"
              value={values.joiningDate}
              onChange={(e) => onChange({ joiningDate: e.target.value })}
              className={cn(inputClass('joiningDate'), 'font-mono-num')}
            />
            {errors.joiningDate && (
              <p className="mt-1 text-xs text-rose-400">{errors.joiningDate}</p>
            )}
          </div>
        </div>

        {/* Live Derived Preview */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#0B111E]/90 p-3 sm:grid-cols-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Annual CTC
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-semibold text-white">
              {formatINR(breakdown.annualCTC)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Monthly Gross
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-semibold text-emerald-300">
              {formatINR(breakdown.monthlyGross)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              PF + Tax Est.
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-medium text-amber-300">
              -{formatINR(breakdown.totalMonthlyDeductions)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Est. Monthly Net
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-semibold text-cyan-300">
              {formatINR(breakdown.monthlyNetTakeHome)}
            </p>
          </div>
        </div>
      </div>

      {/* Status & Skills */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Employment Status *</label>
          <select
            value={values.status}
            onChange={(e) =>
              onChange({ status: e.target.value as EmployeeFormPayload['status'] })
            }
            className={inputClass('status')}
          >
            {EMPLOYEE_STATUSES.map((st) => (
              <option key={st} value={st} className="bg-[#0F172A]">
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Skills & Competency Tags</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder="Type a skill (e.g. TypeScript, Payroll) and press Enter"
              className={inputClass('skills')}
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
          {values.skills.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {values.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-indigo-300 hover:text-white"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Optional Audit Note */}
      {showAuditNote && (
        <div>
          <label className={labelClass}>
            Audit Trail Note{' '}
            <span className="text-slate-500">
              ({isEdit ? 'recorded on changed fields' : 'onboarding remark'})
            </span>
          </label>
          <input
            type="text"
            value={values.auditNote || ''}
            onChange={(e) => onChange({ auditNote: e.target.value })}
            placeholder={
              isEdit
                ? 'e.g. Mid-year performance compensation revision'
                : 'e.g. Lateral hire — Bengaluru Engineering Pod'
            }
            className={inputClass('auditNote')}
          />
        </div>
      )}
    </div>
  );
}
