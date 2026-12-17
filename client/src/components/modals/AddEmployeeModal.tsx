import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, UserPlus, X } from 'lucide-react';
import type { Employee, EmployeeFormPayload } from '../../types/employee';
import { validateEmployeeForm } from '../../utils/validation';
import { EmployeeFormFields } from '../forms/EmployeeFormFields';

interface AddEmployeeModalProps {
  open: boolean;
  duplicateFrom: Employee | null;
  onClose: () => void;
  onSubmit: (payload: EmployeeFormPayload) => Promise<void>;
}

const createInitialValues = (duplicateFrom: Employee | null): EmployeeFormPayload => {
  if (duplicateFrom) {
    const emailParts = duplicateFrom.workEmail.split('@');
    const suggestedEmail =
      emailParts.length === 2
        ? `${emailParts[0]}.copy@${emailParts[1]}`
        : '';
    return {
      employeeCode: '',
      fullName: `${duplicateFrom.fullName} (Copy)`,
      workEmail: suggestedEmail,
      phone: duplicateFrom.phone,
      department: duplicateFrom.department,
      designation: duplicateFrom.designation,
      employmentType: duplicateFrom.employmentType,
      workMode: duplicateFrom.workMode,
      location: duplicateFrom.location,
      baseSalaryINR: duplicateFrom.baseSalaryINR,
      performanceRating: duplicateFrom.performanceRating,
      joiningDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      skills: [...duplicateFrom.skills],
      reportingManager: duplicateFrom.reportingManager,
      auditNote: `Cloned from ${duplicateFrom.employeeCode} (${duplicateFrom.fullName})`,
    };
  }

  return {
    employeeCode: '',
    fullName: '',
    workEmail: '',
    phone: '+91 ',
    department: 'Engineering',
    designation: '',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    location: 'Bengaluru',
    baseSalaryINR: 1800000,
    performanceRating: 4.2,
    joiningDate: new Date().toISOString().slice(0, 10),
    status: 'Active',
    skills: [],
    reportingManager: '',
    auditNote: '',
  };
};

export function AddEmployeeModal({
  open,
  duplicateFrom,
  onClose,
  onSubmit,
}: AddEmployeeModalProps) {
  const [values, setValues] = useState<EmployeeFormPayload>(() =>
    createInitialValues(duplicateFrom)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(createInitialValues(duplicateFrom));
      setErrors({});
      setServerError(null);
    }
  }, [open, duplicateFrom]);

  const handlePatch = (patch: Partial<EmployeeFormPayload>) => {
    setValues((prev) => ({ ...prev, ...patch }));
    const keys = Object.keys(patch);
    if (keys.length > 0) {
      setErrors((prev) => {
        const next = { ...prev };
        for (const k of keys) delete next[k];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const clientErrors = validateEmployeeForm(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values);
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: Record<string, string> };
      if (apiErr.errors) {
        setErrors(apiErr.errors);
      }
      setServerError(apiErr.message || 'Failed to save employee record.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0F172A]/95 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
                  <UserPlus className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {duplicateFrom
                      ? `Duplicate Profile — ${duplicateFrom.employeeCode}`
                      : 'Onboard New Employee'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Validates uniqueness, calculates Indian payroll splits, and writes an initial audit entry
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
              {serverError && (
                <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200">
                  {serverError}
                </div>
              )}

              <EmployeeFormFields
                values={values}
                errors={errors}
                onChange={handlePatch}
                showAuditNote
                isEdit={false}
              />

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-gradient-to-r from-indigo-600 to-indigo-500 px-5 py-2 text-xs font-semibold text-white shadow-lg transition hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {duplicateFrom ? 'Create Duplicate Employee' : 'Onboard Employee'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
