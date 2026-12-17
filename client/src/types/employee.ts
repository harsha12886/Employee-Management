export type Department =
  | 'Engineering'
  | 'Product'
  | 'Design'
  | 'Sales & Growth'
  | 'Operations'
  | 'Finance & Legal';

export type EmploymentType = 'Full-Time' | 'Contract' | 'Consultant';
export type WorkMode = 'Hybrid' | 'Remote' | 'On-Site';
export type EmployeeStatus = 'Active' | 'On Notice' | 'On Leave' | 'Inactive';

export const DEPARTMENTS: Department[] = [
  'Engineering',
  'Product',
  'Design',
  'Sales & Growth',
  'Operations',
  'Finance & Legal',
];

export const EMPLOYMENT_TYPES: EmploymentType[] = ['Full-Time', 'Contract', 'Consultant'];
export const WORK_MODES: WorkMode[] = ['Hybrid', 'Remote', 'On-Site'];
export const EMPLOYEE_STATUSES: EmployeeStatus[] = [
  'Active',
  'On Notice',
  'On Leave',
  'Inactive',
];

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  field: string;
  previousValue: string | null;
  newValue: string | null;
  note: string;
  actor: string;
}

export interface CompensationBreakdown {
  annualCTC: number;
  monthlyGross: number;
  basicMonthly: number;
  hraMonthly: number;
  specialAllowanceMonthly: number;
  employeePFMonthly: number;
  professionalTaxMonthly: number;
  monthlyTDS: number;
  totalMonthlyDeductions: number;
  monthlyNetTakeHome: number;
}

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  workEmail: string;
  phone: string;
  department: Department;
  designation: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  location: string;
  baseSalaryINR: number;
  performanceRating: number;
  joiningDate: string;
  status: EmployeeStatus;
  skills: string[];
  reportingManager: string;
  auditTrail: AuditEntry[];
  compensation: CompensationBreakdown;
  createdAt?: string;
  updatedAt?: string;
}

export interface WorkforceSummary {
  totalHeadcount: number;
  activeCount: number;
  onNoticeCount: number;
  onLeaveCount: number;
  inactiveCount: number;
  activeRatePercent: number;
  totalAnnualPayrollINR: number;
  monthlyPayrollOutflowINR: number;
  averageAnnualCTCINR: number;
  averageMonthlyGrossINR: number;
  averageRating: number;
}

export interface DepartmentBreakdownItem {
  department: Department;
  headcount: number;
  activeCount: number;
  annualPayrollINR: number;
  monthlyPayrollINR: number;
  averageCTCINR: number;
  sharePercent: number;
}

export interface WorkModeBreakdownItem {
  mode: WorkMode;
  count: number;
  percent: number;
}

export interface EmploymentTypeBreakdownItem {
  type: EmploymentType;
  count: number;
  percent: number;
}

export interface EmployeesResponse {
  employees: Employee[];
  total: number;
  filteredCount: number;
  storageMode: 'mongodb' | 'json-fallback';
  summary: WorkforceSummary;
  departmentCounts: Record<string, number>;
  departmentBreakdown: DepartmentBreakdownItem[];
  workModeBreakdown: WorkModeBreakdownItem[];
  employmentTypeBreakdown: EmploymentTypeBreakdownItem[];
}

export type SortField =
  | 'joiningDate'
  | 'fullName'
  | 'baseSalaryINR'
  | 'performanceRating'
  | 'employeeCode';

export interface FilterState {
  search: string;
  department: string;
  status: string;
  workMode: string;
  employmentType: string;
  sortBy: SortField;
  sortOrder: 'asc' | 'desc';
}

export interface EmployeeFormPayload {
  employeeCode?: string;
  fullName: string;
  workEmail: string;
  phone: string;
  department: Department;
  designation: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  location: string;
  baseSalaryINR: number;
  salaryBasis?: 'annual' | 'monthly';
  performanceRating: number;
  joiningDate: string;
  status: EmployeeStatus;
  skills: string[];
  reportingManager: string;
  auditNote?: string;
}
