import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { CompensationBreakdown, Employee, EmploymentType } from '../types/employee';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return inrFormatter.format(safe);
}

export function formatCompactINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 10000000) {
    return `₹${(safe / 10000000).toFixed(2)} Cr`;
  }
  if (safe >= 100000) {
    return `₹${(safe / 100000).toFixed(2)} L`;
  }
  return formatINR(safe);
}

export function formatDateIN(dateString: string): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTimestampIN(isoString: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function estimateAnnualTaxINR(
  annualCTC: number,
  employmentType: EmploymentType = 'Full-Time'
): number {
  if (annualCTC <= 0) return 0;
  const standardDeduction = employmentType === 'Full-Time' ? 75000 : 0;
  const taxable = Math.max(0, annualCTC - standardDeduction);
  if (taxable <= 1200000) return 0;

  let tax = 0;
  const slabs: Array<[number, number]> = [
    [400000, 0],
    [400000, 0.05],
    [400000, 0.1],
    [400000, 0.15],
    [400000, 0.2],
    [400000, 0.25],
    [Infinity, 0.3],
  ];

  let remaining = taxable;
  for (const [limit, rate] of slabs) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, limit);
    tax += chunk * rate;
    remaining -= chunk;
  }

  return Math.round(tax * 1.04);
}

export function calculateCompensationBreakdown(
  annualCTC: number,
  employmentType: EmploymentType = 'Full-Time'
): CompensationBreakdown {
  const safeAnnual = Math.max(0, Math.round(Number(annualCTC) || 0));
  const monthlyGross = Math.round(safeAnnual / 12);
  const basicMonthly = Math.round(monthlyGross * 0.5);
  const hraMonthly = Math.round(basicMonthly * 0.4);
  const specialAllowanceMonthly = Math.max(0, monthlyGross - basicMonthly - hraMonthly);

  const isSalaried = employmentType === 'Full-Time';
  const employeePFMonthly = isSalaried ? Math.round(basicMonthly * 0.12) : 0;
  const professionalTaxMonthly = isSalaried && monthlyGross >= 15000 ? 200 : 0;
  const monthlyTDS = Math.round(estimateAnnualTaxINR(safeAnnual, employmentType) / 12);
  const totalMonthlyDeductions = employeePFMonthly + professionalTaxMonthly + monthlyTDS;
  const monthlyNetTakeHome = Math.max(0, monthlyGross - totalMonthlyDeductions);

  return {
    annualCTC: safeAnnual,
    monthlyGross,
    basicMonthly,
    hraMonthly,
    specialAllowanceMonthly,
    employeePFMonthly,
    professionalTaxMonthly,
    monthlyTDS,
    totalMonthlyDeductions,
    monthlyNetTakeHome,
  };
}

export function getInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'HR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function exportEmployeesToCSV(employees: Employee[]): void {
  const headers = [
    'Employee Code',
    'Full Name',
    'Work Email',
    'Phone',
    'Department',
    'Designation',
    'Employment Type',
    'Work Mode',
    'Location',
    'Annual CTC (INR)',
    'Monthly Gross (INR)',
    'Monthly Net Est (INR)',
    'Performance Rating',
    'Joining Date',
    'Status',
    'Reporting Manager',
    'Skills',
  ];

  const escapeCsv = (value: string | number) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = employees.map((emp) => [
    emp.employeeCode,
    emp.fullName,
    emp.workEmail,
    emp.phone,
    emp.department,
    emp.designation,
    emp.employmentType,
    emp.workMode,
    emp.location,
    emp.baseSalaryINR,
    emp.compensation.monthlyGross,
    emp.compensation.monthlyNetTakeHome,
    emp.performanceRating.toFixed(1),
    emp.joiningDate,
    emp.status,
    emp.reportingManager,
    emp.skills.join(' | '),
  ]);

  const csvContent =
    [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `vanguard-workforce-directory-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
