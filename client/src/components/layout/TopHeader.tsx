import { Download, IndianRupee, Plus, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/formatters';
import type { ActiveTab } from './Sidebar';

interface TopHeaderProps {
  activeTab: ActiveTab;
  compensationView: 'annual' | 'monthly';
  onToggleCompensationView: (mode: 'annual' | 'monthly') => void;
  showDeductionsPreview: boolean;
  onToggleDeductionsPreview: () => void;
  onExportCSV: () => void;
  onOpenAddModal: () => void;
  filteredCount: number;
}

export function TopHeader({
  activeTab,
  compensationView,
  onToggleCompensationView,
  showDeductionsPreview,
  onToggleDeductionsPreview,
  onExportCSV,
  onOpenAddModal,
  filteredCount,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#090D16]/80 px-5 py-3.5 backdrop-blur-xl sm:px-7">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
          {activeTab === 'directory'
            ? 'Workforce Directory & Operations'
            : 'Payroll & HR Intelligence'}
        </h1>
        <p className="text-xs text-slate-400">
          {activeTab === 'directory'
            ? 'Real-time employee lifecycle, INR compensation modeling, and audit governance'
            : 'Live department payroll distribution, headcount telemetry, and attrition watch'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Compensation Basis Toggle */}
        <div className="flex items-center rounded-xl border border-white/10 bg-[#111827]/90 p-0.5">
          <button
            type="button"
            onClick={() => onToggleCompensationView('annual')}
            className={cn(
              'flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition',
              compensationView === 'annual'
                ? 'bg-indigo-500/20 text-indigo-200 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <IndianRupee className="h-3 w-3" />
            Annual CTC
          </button>
          <button
            type="button"
            onClick={() => onToggleCompensationView('monthly')}
            className={cn(
              'flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition',
              compensationView === 'monthly'
                ? 'bg-indigo-500/20 text-indigo-200 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            Monthly Gross
          </button>
        </div>

        {/* PF & Tax Deduction Preview Toggle */}
        <button
          type="button"
          onClick={onToggleDeductionsPreview}
          className={cn(
            'flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition',
            showDeductionsPreview
              ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
              : 'border-white/10 bg-[#111827]/90 text-slate-300 hover:bg-white/5'
          )}
          title="Toggle EPF, Professional Tax & TDS deduction preview"
        >
          <ShieldCheck
            className={cn(
              'h-3.5 w-3.5',
              showDeductionsPreview ? 'text-emerald-400' : 'text-slate-400'
            )}
          />
          <span>PF & Tax Net Preview</span>
        </button>

        {/* CSV Export */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onExportCSV}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111827]/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-white/10"
          title={`Export ${filteredCount} records as CSV`}
        >
          <Download className="h-3.5 w-3.5 text-slate-400" />
          <span className="hidden sm:inline">Export CSV</span>
        </motion.button>

        {/* Primary Add CTA */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onOpenAddModal}
          className="flex items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-gradient-to-r from-indigo-600 to-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.35)] transition hover:from-indigo-500 hover:to-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Onboard Employee</span>
        </motion.button>
      </div>
    </header>
  );
}
