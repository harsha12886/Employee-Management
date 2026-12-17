import { useCallback, useEffect, useRef, useState } from 'react';
import { EmployeeDetailDrawer } from './components/drawer/EmployeeDetailDrawer';
import { EmployeeTable } from './components/directory/EmployeeTable';
import { FilterBar } from './components/directory/FilterBar';
import { SummaryStrip } from './components/directory/SummaryStrip';
import { AmbientBackdrop } from './components/layout/AmbientBackdrop';
import { Sidebar, type ActiveTab } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { AddEmployeeModal } from './components/modals/AddEmployeeModal';
import { DeleteConfirmModal } from './components/modals/DeleteConfirmModal';
import { PayrollAnalyticsView } from './components/analytics/PayrollAnalyticsView';
import { ToastProvider, useToast } from './components/ui/ToastProvider';
import {
  createEmployee,
  deleteEmployee,
  fetchEmployees,
  updateEmployee,
} from './services/api';
import type {
  Employee,
  EmployeeFormPayload,
  EmployeeStatus,
  EmployeesResponse,
  FilterState,
} from './types/employee';
import { exportEmployeesToCSV } from './utils/formatters';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  department: 'All',
  status: 'All',
  workMode: 'All',
  employmentType: 'All',
  sortBy: 'joiningDate',
  sortOrder: 'desc',
};

const EMPTY_RESPONSE: EmployeesResponse = {
  employees: [],
  total: 0,
  filteredCount: 0,
  storageMode: 'json-fallback',
  summary: {
    totalHeadcount: 0,
    activeCount: 0,
    onNoticeCount: 0,
    onLeaveCount: 0,
    inactiveCount: 0,
    activeRatePercent: 0,
    totalAnnualPayrollINR: 0,
    monthlyPayrollOutflowINR: 0,
    averageAnnualCTCINR: 0,
    averageMonthlyGrossINR: 0,
    averageRating: 0,
  },
  departmentCounts: {},
  departmentBreakdown: [],
  workModeBreakdown: [],
  employmentTypeBreakdown: [],
};

function WorkforceDashboard() {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<ActiveTab>('directory');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [data, setData] = useState<EmployeesResponse>(EMPTY_RESPONSE);
  const [orgEmployees, setOrgEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [compensationView, setCompensationView] = useState<'annual' | 'monthly'>('annual');
  const [showDeductionsPreview, setShowDeductionsPreview] = useState(false);

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [duplicateTarget, setDuplicateTarget] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isFirstLoad = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadWorkforce = useCallback(
    async (silent = false) => {
      if (!silent && isFirstLoad.current) {
        setLoading(true);
      }
      setErrorBanner(null);

      try {
        const activeQuery: FilterState = { ...filters, search: debouncedSearch };
        const result = await fetchEmployees(activeQuery);
        setData(result);

        const hasFilters =
          debouncedSearch.trim() !== '' ||
          filters.department !== 'All' ||
          filters.status !== 'All' ||
          filters.workMode !== 'All' ||
          filters.employmentType !== 'All';

        if (!hasFilters) {
          setOrgEmployees(result.employees);
        } else {
          const full = await fetchEmployees(DEFAULT_FILTERS);
          setOrgEmployees(full.employees);
        }

        setSelectedEmployee((prev) => {
          if (!prev) return null;
          return (
            result.employees.find((e) => e.id === prev.id) ||
            prev
          );
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach Vanguard HR API server.';
        setErrorBanner(message);
      } finally {
        setLoading(false);
        isFirstLoad.current = false;
      }
    },
    [
      debouncedSearch,
      filters.department,
      filters.status,
      filters.workMode,
      filters.employmentType,
      filters.sortBy,
      filters.sortOrder,
    ]
  );

  useEffect(() => {
    loadWorkforce();
  }, [loadWorkforce]);

  const handleFilterChange = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleCreateEmployee = async (payload: EmployeeFormPayload) => {
    const res = await createEmployee(payload);
    addToast({
      type: 'success',
      title: 'Employee Onboarded',
      description: `${res.employee.fullName} (${res.employee.employeeCode}) added to ${res.employee.department}.`,
    });
    await loadWorkforce(true);
  };

  const handleUpdateEmployee = async (
    id: string,
    payload: Partial<EmployeeFormPayload>
  ) => {
    const res = await updateEmployee(id, payload);
    setSelectedEmployee(res.employee);
    addToast({
      type: 'success',
      title: 'Profile Updated',
      description: `${res.employee.fullName} (${res.employee.employeeCode}) saved with audit log.`,
    });
    await loadWorkforce(true);
  };

  const handleQuickStatusChange = async (
    employee: Employee,
    nextStatus: EmployeeStatus
  ) => {
    if (employee.status === nextStatus) return;
    try {
      const res = await updateEmployee(employee.id, {
        status: nextStatus,
        auditNote: `Quick status transition from ${employee.status} to ${nextStatus}`,
      });
      if (selectedEmployee?.id === employee.id) {
        setSelectedEmployee(res.employee);
      }
      addToast({
        type: 'info',
        title: 'Status Updated',
        description: `${employee.fullName} is now ${nextStatus}.`,
      });
      await loadWorkforce(true);
    } catch (err: unknown) {
      addToast({
        type: 'error',
        title: 'Status Update Failed',
        description: err instanceof Error ? err.message : 'Unable to update status.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteEmployee(deleteTarget.id);
      if (selectedEmployee?.id === deleteTarget.id) {
        setSelectedEmployee(null);
      }
      addToast({
        type: 'success',
        title: 'Record Removed',
        description: res.message,
      });
      setDeleteTarget(null);
      await loadWorkforce(true);
    } catch (err: unknown) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Unable to delete employee.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = () => {
    if (data.employees.length === 0) {
      addToast({
        type: 'info',
        title: 'Nothing to Export',
        description: 'No employee records match the current filters.',
      });
      return;
    }
    exportEmployeesToCSV(data.employees);
    addToast({
      type: 'success',
      title: 'CSV Exported',
      description: `Downloaded ${data.employees.length} employee records with INR payroll metrics.`,
    });
  };

  return (
    <div className="relative flex min-h-screen w-full text-slate-100">
      <AmbientBackdrop />

      <Sidebar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenAddModal={() => {
          setDuplicateTarget(null);
          setAddModalOpen(true);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        selectedDepartment={filters.department}
        onSelectDepartment={(department) => handleFilterChange({ department })}
        departmentCounts={data.departmentCounts}
        totalHeadcount={data.summary.totalHeadcount}
        storageMode={data.storageMode}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <TopHeader
          activeTab={activeTab}
          compensationView={compensationView}
          onToggleCompensationView={setCompensationView}
          showDeductionsPreview={showDeductionsPreview}
          onToggleDeductionsPreview={() => setShowDeductionsPreview((s) => !s)}
          onExportCSV={handleExportCSV}
          onOpenAddModal={() => {
            setDuplicateTarget(null);
            setAddModalOpen(true);
          }}
          filteredCount={data.filteredCount}
        />

        <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {errorBanner && (
            <div className="mb-5 flex items-center justify-between rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <span>
                <strong>API Connection Issue:</strong> {errorBanner}
              </span>
              <button
                type="button"
                onClick={() => loadWorkforce()}
                className="rounded-lg border border-rose-400/30 bg-rose-500/20 px-3 py-1 font-medium text-white hover:bg-rose-500/30"
              >
                Retry
              </button>
            </div>
          )}

          {activeTab === 'directory' ? (
            <div className="space-y-5">
              <SummaryStrip
                summary={data.summary}
                compensationView={compensationView}
              />

              <FilterBar
                filters={filters}
                onChange={handleFilterChange}
                onReset={handleResetFilters}
                totalCount={data.total}
                filteredCount={data.filteredCount}
              />

              <EmployeeTable
                employees={data.employees}
                loading={loading}
                compensationView={compensationView}
                showDeductionsPreview={showDeductionsPreview}
                totalPayrollINR={data.summary.totalAnnualPayrollINR}
                selectedEmployeeId={selectedEmployee?.id ?? null}
                onSelectEmployee={setSelectedEmployee}
                onQuickStatusChange={handleQuickStatusChange}
                onDuplicateEmployee={(emp) => {
                  setDuplicateTarget(emp);
                  setAddModalOpen(true);
                }}
                onDeleteEmployee={setDeleteTarget}
                onResetFilters={handleResetFilters}
              />
            </div>
          ) : (
            <PayrollAnalyticsView
              employees={orgEmployees.length > 0 ? orgEmployees : data.employees}
              summary={data.summary}
              departmentBreakdown={data.departmentBreakdown}
              workModeBreakdown={data.workModeBreakdown}
              employmentTypeBreakdown={data.employmentTypeBreakdown}
              compensationView={compensationView}
              onSelectEmployee={setSelectedEmployee}
            />
          )}
        </main>
      </div>

      {/* Slide-Over Employee Profile, Edit & Audit Drawer */}
      <EmployeeDetailDrawer
        employee={selectedEmployee}
        totalPayrollINR={data.summary.totalAnnualPayrollINR}
        onClose={() => setSelectedEmployee(null)}
        onUpdate={handleUpdateEmployee}
        onDuplicate={(emp) => {
          setDuplicateTarget(emp);
          setAddModalOpen(true);
        }}
        onDelete={setDeleteTarget}
      />

      {/* Add / Duplicate Employee Modal */}
      <AddEmployeeModal
        open={addModalOpen}
        duplicateFrom={duplicateTarget}
        onClose={() => {
          setAddModalOpen(false);
          setDuplicateTarget(null);
        }}
        onSubmit={handleCreateEmployee}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        employee={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <WorkforceDashboard />
    </ToastProvider>
  );
}
