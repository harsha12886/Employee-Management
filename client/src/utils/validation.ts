import type { EmployeeFormPayload } from '../types/employee';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,18}\d$/;
const CODE_REGEX = /^[A-Z0-9-]{3,20}$/;

export function validateEmployeeForm(
  values: EmployeeFormPayload
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (values.employeeCode && values.employeeCode.trim()) {
    if (!CODE_REGEX.test(values.employeeCode.trim().toUpperCase())) {
      errors.employeeCode = 'Employee ID must be 3–20 alphanumeric chars/hyphens (e.g., EMP-1042).';
    }
  }

  if (!values.fullName || values.fullName.trim().length < 2) {
    errors.fullName = 'Full name is required (at least 2 characters).';
  }

  if (!values.workEmail || !EMAIL_REGEX.test(values.workEmail.trim())) {
    errors.workEmail = 'Enter a valid corporate email address.';
  }

  if (!values.phone || !PHONE_REGEX.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number (e.g., +91 98765 43210).';
  }

  if (!values.designation || values.designation.trim().length < 2) {
    errors.designation = 'Designation / role title is required.';
  }

  if (!values.location || values.location.trim().length < 2) {
    errors.location = 'Work location is required.';
  }

  if (!values.reportingManager || values.reportingManager.trim().length < 2) {
    errors.reportingManager = 'Reporting manager name is required.';
  }

  const salary = Number(values.baseSalaryINR);
  if (!Number.isFinite(salary) || salary <= 0) {
    errors.baseSalaryINR = 'Compensation must be a positive amount in ₹.';
  }

  const rating = Number(values.performanceRating);
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    errors.performanceRating = 'Performance rating must be between 1.0 and 5.0.';
  }

  if (!values.joiningDate) {
    errors.joiningDate = 'Joining date is required.';
  }

  return errors;
}
