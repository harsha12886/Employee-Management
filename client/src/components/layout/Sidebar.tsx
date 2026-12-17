import { motion } from 'framer-motion';
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  Database,
  HardDrive,
  UserPlus,
  Users,
} from 'lucide-react';
import { DEPARTMENTS } from '../../types/employee';
import { cn } from '../../utils/formatters';

export type ActiveTab = 'directory' | 'analytics';

interface SidebarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  onOpenAddModal: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  selectedDepartment: string;
  onSelectDepartment: (department: string) => void;
  departmentCounts: Record<string, number>;
  totalHeadcount: number;
  storageMode: 'mongodb' | 'json-fallback';
}

export function Sidebar({
  activeTab,
  onChangeTab,
  onOpenAddModal,
  collapsed,
  onToggleCollapse,
  selectedDepartment,
  onSelectDepartment,
  departmentCounts,
  totalHeadcount,
  storageMode,
}: SidebarProps) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 78 : 264 }}
      transition={{ duration: 0.22, ease: 'easeInOut' }}
      className="relative z-20 flex h-screen shrink-0 flex-col border-r border-slate-800/80 bg-[#0C1220]/85 backdrop-blur-xl"
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-400/30 bg-gradient-to-br from-indigo-500/30 via-indigo-600/20 to-emerald-500/20 shadow-inner">
            <Building2 className="h-4.5 w-4.5 text-indigo-300" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold tracking-tight text-white">
                  Vanguard HR
                </span>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.2 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  OS
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400">Workforce & Payroll</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Primary Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>
        )}

        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => onChangeTab('directory')}
            className={cn(
              'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              activeTab === 'directory'
                ? 'bg-indigo-500/15 text-white border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.12)]'
                : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
            )}
          >
            <Users
              className={cn(
                'h-4.5 w-4.5 shrink-0',
                activeTab === 'directory' ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
              )}
            />
            {!collapsed && (
              <>
                <span className="flex-1 text-left">Directory</span>
                <span className="font-mono-num rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[11px] text-slate-300">
                  {totalHeadcount}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:border-emerald-500/25 hover:bg-emerald-500/10 hover:text-emerald-200"
          >
            <UserPlus className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
            {!collapsed && <span className="flex-1 text-left">Add Employee</span>}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('analytics')}
            className={cn(
              'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              activeTab === 'analytics'
                ? 'bg-indigo-500/15 text-white border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.12)]'
                : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
            )}
          >
            <BarChart3
              className={cn(
                'h-4.5 w-4.5 shrink-0',
                activeTab === 'analytics' ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
              )}
            />
            {!collapsed && <span className="flex-1 text-left">Payroll & HR Analytics</span>}
          </button>
        </nav>

        {/* Quick Department Filters */}
        {!collapsed && (
          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between px-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Departments
              </p>
              {selectedDepartment !== 'All' && (
                <button
                  type="button"
                  onClick={() => onSelectDepartment('All')}
                  className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onSelectDepartment('All');
                  onChangeTab('directory');
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition',
                  selectedDepartment === 'All'
                    ? 'bg-white/8 text-slate-100'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                )}
              >
                <span>All Departments</span>
                <span className="font-mono-num text-[11px] text-slate-400">
                  {totalHeadcount}
                </span>
              </button>

              {DEPARTMENTS.map((dept) => {
                const count = departmentCounts[dept] ?? 0;
                const isActive = selectedDepartment === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => {
                      onSelectDepartment(dept);
                      onChangeTab('directory');
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition',
                      isActive
                        ? 'bg-indigo-500/15 font-medium text-indigo-200'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    )}
                  >
                    <span className="truncate">{dept}</span>
                    <span
                      className={cn(
                        'font-mono-num rounded px-1.5 py-0.2 text-[11px]',
                        isActive
                          ? 'bg-indigo-500/25 text-indigo-200'
                          : 'text-slate-500'
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Persistence Footer */}
      <div className="border-t border-slate-800/80 p-3">
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2',
            collapsed && 'justify-center px-0'
          )}
          title={
            storageMode === 'mongodb'
              ? 'Connected to MongoDB (Mongoose)'
              : 'Persistent JSON Store fallback (server/data/employees.json)'
          }
        >
          {storageMode === 'mongodb' ? (
            <Database className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <HardDrive className="h-4 w-4 shrink-0 text-amber-400" />
          )}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-slate-200">
                {storageMode === 'mongodb' ? 'MongoDB Live' : 'JSON Store Active'}
              </p>
              <p className="truncate text-[10px] text-slate-400">
                {storageMode === 'mongodb'
                  ? 'workforce_hr_pro'
                  : 'server/data/employees.json'}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
