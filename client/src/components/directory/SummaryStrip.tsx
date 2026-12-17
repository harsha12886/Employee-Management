import { motion } from 'framer-motion';
import { AlertTriangle, IndianRupee, TrendingUp, Users } from 'lucide-react';
import type { WorkforceSummary } from '../../types/employee';
import { formatCompactINR, formatINR } from '../../utils/formatters';

interface SummaryStripProps {
  summary: WorkforceSummary;
  compensationView: 'annual' | 'monthly';
}

export function SummaryStrip({ summary, compensationView }: SummaryStripProps) {
  const cards = [
    {
      label: 'Total Workforce',
      value: String(summary.totalHeadcount),
      sub: `${summary.activeCount} Active (${summary.activeRatePercent}%)`,
      icon: Users,
      accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/25',
    },
    {
      label:
        compensationView === 'monthly'
          ? 'Monthly Payroll Outflow'
          : 'Annualized Payroll Commitment',
      value: formatINR(
        compensationView === 'monthly'
          ? summary.monthlyPayrollOutflowINR
          : summary.totalAnnualPayrollINR
      ),
      sub:
        compensationView === 'monthly'
          ? `Annualized: ${formatCompactINR(summary.totalAnnualPayrollINR)}`
          : `Monthly Outflow: ${formatCompactINR(summary.monthlyPayrollOutflowINR)}`,
      icon: IndianRupee,
      accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25',
    },
    {
      label:
        compensationView === 'monthly'
          ? 'Avg Monthly Gross'
          : 'Avg Annual CTC',
      value: formatINR(
        compensationView === 'monthly'
          ? summary.averageMonthlyGrossINR
          : summary.averageAnnualCTCINR
      ),
      sub: `Avg Rating: ${summary.averageRating.toFixed(1)} / 5.0`,
      icon: TrendingUp,
      accent: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/25',
    },
    {
      label: 'Notice & Leave Watch',
      value: String(summary.onNoticeCount + summary.onLeaveCount),
      sub: `${summary.onNoticeCount} On Notice • ${summary.onLeaveCount} On Leave`,
      icon: AlertTriangle,
      accent: 'text-amber-400 bg-amber-500/15 border-amber-500/25',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.04 }}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111827]/75 p-4 backdrop-blur-md transition hover:border-slate-600/80 hover:bg-[#111827]/95"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-400">{card.label}</p>
                <p className="font-mono-num mt-1.5 truncate text-2xl font-semibold tracking-tight text-white">
                  {card.value}
                </p>
                <p className="mt-1 truncate text-xs text-slate-400">{card.sub}</p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.accent}`}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
