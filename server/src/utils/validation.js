import {
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
  EMPLOYEE_STATUSES,
  WORK_MODES,
} from '../constants/workforce.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,18}\d$/;
const CODE_REGEX = /^[A-Z0-9-]{3,20}$/;

export class ValidationError extends Error {
  constructor(message, statusCode = 400, errors = {}) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export function formatINRSimple(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function normalizeSkills(skills) {
  if (!skills) return [];
  const list = Array.isArray(skills)
    ? skills
    : String(skills)
        .split(',')
        .map((s) => s.trim());

  const seen = new Set();
  const normalized = [];
  for (const raw of list) {
    const clean = String(raw || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      normalized.push(clean);
    }
  }
  return normalized.slice(0, 15);
}

export function validateAndNormalizeEmployee(payload = {}, { isUpdate = false } = {}) {
  const errors = {};
  const data = {};

  const checkRequired = (field, label) => {
    if (!isUpdate && (payload[field] === undefined || payload[field] === null || String(payload[field]).trim() === '')) {
      errors[field] = `${label} is required.`;
      return false;
    }
    return payload[field] !== undefined;
  };

  if (payload.employeeCode !== undefined && String(payload.employeeCode).trim() !== '') {
    const code = String(payload.employeeCode).trim().toUpperCase();
    if (!CODE_REGEX.test(code)) {
      errors.employeeCode = 'Employee ID must be 3-20 alphanumeric characters or hyphens (e.g., EMP-1042).';
    } else {
      data.employeeCode = code;
    }
  }

  if (checkRequired('fullName', 'Full name')) {
    const name = String(payload.fullName || '').trim();
    if (name.length < 2 || name.length > 100) {
      errors.fullName = 'Full name must be between 2 and 100 characters.';
    } else {
      data.fullName = name;
    }
  }

  if (checkRequired('workEmail', 'Work email')) {
    const email = String(payload.workEmail || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      errors.workEmail = 'Enter a valid work email address.';
    } else {
      data.workEmail = email;
    }
  }

  if (checkRequired('phone', 'Phone number')) {
    const phone = String(payload.phone || '').trim();
    if (!PHONE_REGEX.test(phone)) {
      errors.phone = 'Enter a valid phone number (e.g., +91 98765 43210).';
    } else {
      data.phone = phone;
    }
  }

  if (checkRequired('department', 'Department')) {
    const dept = String(payload.department || '').trim();
    if (!DEPARTMENTS.includes(dept)) {
      errors.department = `Department must be one of: ${DEPARTMENTS.join(', ')}.`;
    } else {
      data.department = dept;
    }
  }

  if (checkRequired('designation', 'Designation / role')) {
    const designation = String(payload.designation || '').trim();
    if (designation.length < 2 || designation.length > 100) {
      errors.designation = 'Designation must be between 2 and 100 characters.';
    } else {
      data.designation = designation;
    }
  }

  if (checkRequired('employmentType', 'Employment type')) {
    const employmentType = String(payload.employmentType || '').trim();
    if (!EMPLOYMENT_TYPES.includes(employmentType)) {
      errors.employmentType = `Employment type must be one of: ${EMPLOYMENT_TYPES.join(', ')}.`;
    } else {
      data.employmentType = employmentType;
    }
  }

  if (checkRequired('workMode', 'Work mode')) {
    const workMode = String(payload.workMode || '').trim();
    if (!WORK_MODES.includes(workMode)) {
      errors.workMode = `Work mode must be one of: ${WORK_MODES.join(', ')}.`;
    } else {
      data.workMode = workMode;
    }
  }

  if (checkRequired('location', 'Location')) {
    const location = String(payload.location || '').trim();
    if (location.length < 2 || location.length > 80) {
      errors.location = 'Location must be between 2 and 80 characters.';
    } else {
      data.location = location;
    }
  }

  if (checkRequired('baseSalaryINR', 'Compensation (₹)')) {
    const rawSalary = Number(payload.baseSalaryINR);
    if (!Number.isFinite(rawSalary) || rawSalary <= 0) {
      errors.baseSalaryINR = 'Compensation must be a positive INR amount greater than ₹0.';
    } else {
      const basis = payload.salaryBasis === 'monthly' ? 'monthly' : 'annual';
      const annualCTC = basis === 'monthly' ? Math.round(rawSalary * 12) : Math.round(rawSalary);
      if (annualCTC > 500000000) {
        errors.baseSalaryINR = 'Compensation exceeds supported threshold.';
      } else {
        data.baseSalaryINR = annualCTC;
      }
    }
  }

  if (payload.performanceRating !== undefined) {
    const rating = Number(payload.performanceRating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      errors.performanceRating = 'Performance rating must be between 1.0 and 5.0.';
    } else {
      data.performanceRating = Math.round(rating * 10) / 10;
    }
  } else if (!isUpdate) {
    data.performanceRating = 4.0;
  }

  if (checkRequired('joiningDate', 'Joining date')) {
    const rawDate = String(payload.joiningDate || '').trim();
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.joiningDate = 'Joining date must be a valid date.';
    } else {
      data.joiningDate = parsed.toISOString().slice(0, 10);
    }
  }

  if (payload.status !== undefined) {
    const status = String(payload.status || '').trim();
    if (!EMPLOYEE_STATUSES.includes(status)) {
      errors.status = `Status must be one of: ${EMPLOYEE_STATUSES.join(', ')}.`;
    } else {
      data.status = status;
    }
  } else if (!isUpdate) {
    data.status = 'Active';
  }

  if (payload.skills !== undefined) {
    data.skills = normalizeSkills(payload.skills);
  } else if (!isUpdate) {
    data.skills = [];
  }

  if (checkRequired('reportingManager', 'Reporting manager')) {
    const manager = String(payload.reportingManager || '').trim();
    if (manager.length < 2 || manager.length > 100) {
      errors.reportingManager = 'Reporting manager must be between 2 and 100 characters.';
    } else {
      data.reportingManager = manager;
    }
  }

  if (Object.keys(errors).length > 0) {
    const firstMsg = Object.values(errors)[0];
    throw new ValidationError(firstMsg, 400, errors);
  }

  return data;
}
