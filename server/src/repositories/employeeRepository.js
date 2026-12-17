import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { getStorageMode, JSON_STORE_PATH } from '../config/db.js';
import {
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
  TRACKED_AUDIT_FIELDS,
  WORK_MODES,
} from '../constants/workforce.js';
import { SEED_EMPLOYEES } from '../data/seedEmployees.js';
import { EmployeeModel } from '../models/Employee.js';
import { computeCompensationBreakdown } from '../utils/compensation.js';
import {
  formatINRSimple,
  ValidationError,
  validateAndNormalizeEmployee,
} from '../utils/validation.js';

let writeQueue = Promise.resolve();

function serializeWrite(task) {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => {});
  return run;
}

async function readJsonStore() {
  try {
    const raw = await fs.readFile(JSON_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeJsonStore(records) {
  const tempPath = `${JSON_STORE_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(records, null, 2), 'utf8');
  await fs.rename(tempPath, JSON_STORE_PATH);
}

function enrichEmployee(record) {
  const plain = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  const id = plain.id || (plain._id ? String(plain._id) : undefined);
  const compensation = computeCompensationBreakdown(plain.baseSalaryINR, plain.employmentType);

  return {
    id,
    employeeCode: plain.employeeCode,
    fullName: plain.fullName,
    workEmail: plain.workEmail,
    phone: plain.phone,
    department: plain.department,
    designation: plain.designation,
    employmentType: plain.employmentType,
    workMode: plain.workMode,
    location: plain.location,
    baseSalaryINR: plain.baseSalaryINR,
    performanceRating: plain.performanceRating,
    joiningDate: plain.joiningDate,
    status: plain.status,
    skills: Array.isArray(plain.skills) ? plain.skills : [],
    reportingManager: plain.reportingManager,
    auditTrail: Array.isArray(plain.auditTrail)
      ? [...plain.auditTrail].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      : [],
    compensation,
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
}

function generateNextEmployeeCode(existingRecords) {
  let maxNumber = 1000;
  for (const emp of existingRecords) {
    const match = String(emp.employeeCode || '').match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) maxNumber = num;
    }
  }
  return `EMP-${maxNumber + 1}`;
}

function buildDiffAuditEntries(existing, updates, customNote = '') {
  const entries = [];
  const now = new Date().toISOString();

  for (const { key, label } of TRACKED_AUDIT_FIELDS) {
    if (updates[key] === undefined) continue;
    const prev = existing[key];
    const next = updates[key];

    if (String(prev) === String(next)) continue;

    if (key === 'baseSalaryINR') {
      const diffPct =
        prev > 0 ? (((next - prev) / prev) * 100).toFixed(1) : '0.0';
      const sign = next >= prev ? '+' : '';
      entries.push({
        id: `aud-${crypto.randomUUID().slice(0, 8)}`,
        timestamp: now,
        action: 'Compensation Revision',
        field: key,
        previousValue: formatINRSimple(prev),
        newValue: formatINRSimple(next),
        note:
          customNote ||
          `Annual CTC adjusted (${sign}${diffPct}%) from ${formatINRSimple(prev)} to ${formatINRSimple(next)}`,
        actor: 'Compensation & HR',
      });
    } else if (key === 'status') {
      entries.push({
        id: `aud-${crypto.randomUUID().slice(0, 8)}`,
        timestamp: now,
        action: 'Status Updated',
        field: key,
        previousValue: String(prev),
        newValue: String(next),
        note: customNote || `Employment status transitioned from ${prev} to ${next}`,
        actor: 'HR Operations',
      });
    } else {
      entries.push({
        id: `aud-${crypto.randomUUID().slice(0, 8)}`,
        timestamp: now,
        action: `${label} Updated`,
        field: key,
        previousValue: String(prev ?? ''),
        newValue: String(next ?? ''),
        note: customNote || `${label} updated via Workforce Console`,
        actor: 'HR Operations',
      });
    }
  }

  if (
    updates.skills !== undefined &&
    JSON.stringify(existing.skills || []) !== JSON.stringify(updates.skills || [])
  ) {
    entries.push({
      id: `aud-${crypto.randomUUID().slice(0, 8)}`,
      timestamp: now,
      action: 'Skills Matrix Updated',
      field: 'skills',
      previousValue: (existing.skills || []).join(', ') || 'None',
      newValue: (updates.skills || []).join(', ') || 'None',
      note: customNote || 'Employee competency tags updated',
      actor: 'HR Operations',
    });
  }

  return entries;
}

export function computeWorkforceAnalytics(employees) {
  const totalHeadcount = employees.length;
  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const onNoticeCount = employees.filter((e) => e.status === 'On Notice').length;
  const onLeaveCount = employees.filter((e) => e.status === 'On Leave').length;
  const inactiveCount = employees.filter((e) => e.status === 'Inactive').length;

  const payrollEligible = employees.filter((e) => e.status !== 'Inactive');
  const totalAnnualPayrollINR = payrollEligible.reduce(
    (sum, e) => sum + (Number(e.baseSalaryINR) || 0),
    0
  );
  const monthlyPayrollOutflowINR = payrollEligible.reduce(
    (sum, e) => sum + Math.round((Number(e.baseSalaryINR) || 0) / 12),
    0
  );
  const averageAnnualCTCINR =
    payrollEligible.length > 0
      ? Math.round(totalAnnualPayrollINR / payrollEligible.length)
      : 0;
  const averageMonthlyGrossINR =
    payrollEligible.length > 0
      ? Math.round(monthlyPayrollOutflowINR / payrollEligible.length)
      : 0;
  const averageRating =
    totalHeadcount > 0
      ? Number(
          (
            employees.reduce((sum, e) => sum + (Number(e.performanceRating) || 0), 0) /
            totalHeadcount
          ).toFixed(2)
        )
      : 0;

  const departmentCounts = {};
  const departmentBreakdown = DEPARTMENTS.map((dept) => {
    const deptEmployees = employees.filter((e) => e.department === dept);
    const deptActivePayroll = deptEmployees.filter((e) => e.status !== 'Inactive');
    const annualPayrollINR = deptActivePayroll.reduce(
      (sum, e) => sum + (Number(e.baseSalaryINR) || 0),
      0
    );
    const monthlyPayrollINR = Math.round(annualPayrollINR / 12);
    const sharePercent =
      totalAnnualPayrollINR > 0
        ? Number(((annualPayrollINR / totalAnnualPayrollINR) * 100).toFixed(1))
        : 0;

    departmentCounts[dept] = deptEmployees.length;

    return {
      department: dept,
      headcount: deptEmployees.length,
      activeCount: deptEmployees.filter((e) => e.status === 'Active').length,
      annualPayrollINR,
      monthlyPayrollINR,
      averageCTCINR:
        deptActivePayroll.length > 0
          ? Math.round(annualPayrollINR / deptActivePayroll.length)
          : 0,
      sharePercent,
    };
  });

  const workModeBreakdown = WORK_MODES.map((mode) => {
    const count = employees.filter((e) => e.workMode === mode).length;
    return {
      mode,
      count,
      percent: totalHeadcount > 0 ? Number(((count / totalHeadcount) * 100).toFixed(1)) : 0,
    };
  });

  const employmentTypeBreakdown = EMPLOYMENT_TYPES.map((type) => {
    const count = employees.filter((e) => e.employmentType === type).length;
    return {
      type,
      count,
      percent: totalHeadcount > 0 ? Number(((count / totalHeadcount) * 100).toFixed(1)) : 0,
    };
  });

  return {
    summary: {
      totalHeadcount,
      activeCount,
      onNoticeCount,
      onLeaveCount,
      inactiveCount,
      activeRatePercent:
        totalHeadcount > 0 ? Number(((activeCount / totalHeadcount) * 100).toFixed(1)) : 0,
      totalAnnualPayrollINR,
      monthlyPayrollOutflowINR,
      averageAnnualCTCINR,
      averageMonthlyGrossINR,
      averageRating,
    },
    departmentCounts,
    departmentBreakdown,
    workModeBreakdown,
    employmentTypeBreakdown,
  };
}

export async function seedIfEmpty() {
  if (getStorageMode() === 'mongodb') {
    const count = await EmployeeModel.countDocuments();
    if (count === 0) {
      await EmployeeModel.insertMany(SEED_EMPLOYEES);
      console.log(`[Seed] Inserted ${SEED_EMPLOYEES.length} seed employees into MongoDB.`);
    }
    return;
  }

  await serializeWrite(async () => {
    const current = await readJsonStore();
    if (current.length === 0) {
      const now = new Date().toISOString();
      const seeded = SEED_EMPLOYEES.map((emp) => ({
        id: crypto.randomUUID(),
        ...emp,
        createdAt: now,
        updatedAt: now,
      }));
      await writeJsonStore(seeded);
      console.log(`[Seed] Seeded ${seeded.length} realistic employee profiles into JSON store.`);
    }
  });
}

async function fetchAllRaw() {
  if (getStorageMode() === 'mongodb') {
    const docs = await EmployeeModel.find().lean();
    return docs.map((doc) => ({
      ...doc,
      id: doc._id.toString(),
    }));
  }
  return readJsonStore();
}

export async function listEmployees(query = {}) {
  const allRaw = await fetchAllRaw();
  const allEmployees = allRaw.map(enrichEmployee);
  const analytics = computeWorkforceAnalytics(allEmployees);

  const {
    search = '',
    department = '',
    status = '',
    workMode = '',
    employmentType = '',
    sortBy = 'joiningDate',
    sortOrder = 'desc',
  } = query;

  let filtered = [...allEmployees];

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    filtered = filtered.filter((emp) => {
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.workEmail.toLowerCase().includes(q) ||
        emp.employeeCode.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q) ||
        emp.location.toLowerCase().includes(q) ||
        emp.skills.some((skill) => skill.toLowerCase().includes(q))
      );
    });
  }

  if (department && department !== 'All') {
    filtered = filtered.filter((emp) => emp.department === department);
  }
  if (status && status !== 'All') {
    filtered = filtered.filter((emp) => emp.status === status);
  }
  if (workMode && workMode !== 'All') {
    filtered = filtered.filter((emp) => emp.workMode === workMode);
  }
  if (employmentType && employmentType !== 'All') {
    filtered = filtered.filter((emp) => emp.employmentType === employmentType);
  }

  const order = sortOrder === 'asc' ? 1 : -1;
  filtered.sort((a, b) => {
    switch (sortBy) {
      case 'fullName':
        return a.fullName.localeCompare(b.fullName) * order;
      case 'baseSalaryINR':
        return (a.baseSalaryINR - b.baseSalaryINR) * order;
      case 'performanceRating':
        return (a.performanceRating - b.performanceRating) * order;
      case 'employeeCode':
        return a.employeeCode.localeCompare(b.employeeCode) * order;
      case 'joiningDate':
      default:
        return (new Date(a.joiningDate) - new Date(b.joiningDate)) * order;
    }
  });

  return {
    employees: filtered,
    total: allEmployees.length,
    filteredCount: filtered.length,
    storageMode: getStorageMode(),
    ...analytics,
  };
}

export async function getEmployeeById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await EmployeeModel.findById(id).catch(() => null);
    return doc ? enrichEmployee(doc) : null;
  }

  const all = await readJsonStore();
  const found = all.find((emp) => emp.id === id || emp.employeeCode === id);
  return found ? enrichEmployee(found) : null;
}

export async function createEmployee(payload) {
  const normalized = validateAndNormalizeEmployee(payload, { isUpdate: false });
  const now = new Date().toISOString();

  if (getStorageMode() === 'mongodb') {
    const existingAll = await EmployeeModel.find({}, { employeeCode: 1, workEmail: 1 }).lean();

    if (existingAll.some((e) => e.workEmail.toLowerCase() === normalized.workEmail)) {
      throw new ValidationError(
        `An employee with work email "${normalized.workEmail}" already exists.`,
        409,
        { workEmail: 'Work email must be unique across the organization.' }
      );
    }

    const employeeCode =
      normalized.employeeCode || generateNextEmployeeCode(existingAll);

    if (existingAll.some((e) => e.employeeCode.toUpperCase() === employeeCode)) {
      throw new ValidationError(
        `Employee ID "${employeeCode}" is already assigned.`,
        409,
        { employeeCode: 'Employee ID must be unique.' }
      );
    }

    const initialAudit = [
      {
        id: `aud-${crypto.randomUUID().slice(0, 8)}`,
        timestamp: now,
        action: 'Employee Onboarded',
        field: 'profile',
        previousValue: null,
        newValue: `${normalized.designation} — ${formatINRSimple(normalized.baseSalaryINR)}`,
        note:
          payload.auditNote ||
          `Onboarded into ${normalized.department} (${normalized.workMode}, ${normalized.location})`,
        actor: 'HR Operations',
      },
    ];

    const created = await EmployeeModel.create({
      ...normalized,
      employeeCode,
      auditTrail: initialAudit,
    });
    return enrichEmployee(created);
  }

  return serializeWrite(async () => {
    const all = await readJsonStore();

    if (all.some((e) => e.workEmail.toLowerCase() === normalized.workEmail)) {
      throw new ValidationError(
        `An employee with work email "${normalized.workEmail}" already exists.`,
        409,
        { workEmail: 'Work email must be unique across the organization.' }
      );
    }

    const employeeCode = normalized.employeeCode || generateNextEmployeeCode(all);
    if (all.some((e) => e.employeeCode.toUpperCase() === employeeCode)) {
      throw new ValidationError(
        `Employee ID "${employeeCode}" is already assigned.`,
        409,
        { employeeCode: 'Employee ID must be unique.' }
      );
    }

    const newEmployee = {
      id: crypto.randomUUID(),
      ...normalized,
      employeeCode,
      auditTrail: [
        {
          id: `aud-${crypto.randomUUID().slice(0, 8)}`,
          timestamp: now,
          action: 'Employee Onboarded',
          field: 'profile',
          previousValue: null,
          newValue: `${normalized.designation} — ${formatINRSimple(normalized.baseSalaryINR)}`,
          note:
            payload.auditNote ||
            `Onboarded into ${normalized.department} (${normalized.workMode}, ${normalized.location})`,
          actor: 'HR Operations',
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    all.push(newEmployee);
    await writeJsonStore(all);
    return enrichEmployee(newEmployee);
  });
}

export async function updateEmployee(id, payload) {
  const normalized = validateAndNormalizeEmployee(payload, { isUpdate: true });
  const now = new Date().toISOString();

  if (getStorageMode() === 'mongodb') {
    const existing = await EmployeeModel.findById(id).catch(() => null);
    if (!existing) return null;

    if (normalized.workEmail && normalized.workEmail !== existing.workEmail) {
      const emailTaken = await EmployeeModel.findOne({
        workEmail: normalized.workEmail,
        _id: { $ne: existing._id },
      });
      if (emailTaken) {
        throw new ValidationError(
          `Work email "${normalized.workEmail}" is already assigned to another employee.`,
          409,
          { workEmail: 'Work email must be unique.' }
        );
      }
    }

    if (normalized.employeeCode && normalized.employeeCode !== existing.employeeCode) {
      const codeTaken = await EmployeeModel.findOne({
        employeeCode: normalized.employeeCode,
        _id: { $ne: existing._id },
      });
      if (codeTaken) {
        throw new ValidationError(
          `Employee ID "${normalized.employeeCode}" is already assigned.`,
          409,
          { employeeCode: 'Employee ID must be unique.' }
        );
      }
    }

    const newEntries = buildDiffAuditEntries(existing.toObject(), normalized, payload.auditNote);
    Object.assign(existing, normalized);
    if (newEntries.length > 0) {
      existing.auditTrail = [...newEntries, ...(existing.auditTrail || [])];
    }

    await existing.save();
    return enrichEmployee(existing);
  }

  return serializeWrite(async () => {
    const all = await readJsonStore();
    const idx = all.findIndex((e) => e.id === id);
    if (idx === -1) return null;

    const existing = all[idx];

    if (
      normalized.workEmail &&
      normalized.workEmail !== existing.workEmail &&
      all.some((e) => e.id !== id && e.workEmail.toLowerCase() === normalized.workEmail)
    ) {
      throw new ValidationError(
        `Work email "${normalized.workEmail}" is already assigned to another employee.`,
        409,
        { workEmail: 'Work email must be unique.' }
      );
    }

    if (
      normalized.employeeCode &&
      normalized.employeeCode !== existing.employeeCode &&
      all.some((e) => e.id !== id && e.employeeCode.toUpperCase() === normalized.employeeCode)
    ) {
      throw new ValidationError(
        `Employee ID "${normalized.employeeCode}" is already assigned.`,
        409,
        { employeeCode: 'Employee ID must be unique.' }
      );
    }

    const newEntries = buildDiffAuditEntries(existing, normalized, payload.auditNote);
    const updated = {
      ...existing,
      ...normalized,
      auditTrail: [...newEntries, ...(existing.auditTrail || [])],
      updatedAt: now,
    };

    all[idx] = updated;
    await writeJsonStore(all);
    return enrichEmployee(updated);
  });
}

export async function deleteEmployee(id) {
  if (getStorageMode() === 'mongodb') {
    const deleted = await EmployeeModel.findByIdAndDelete(id).catch(() => null);
    return deleted ? enrichEmployee(deleted) : null;
  }

  return serializeWrite(async () => {
    const all = await readJsonStore();
    const idx = all.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const [removed] = all.splice(idx, 1);
    await writeJsonStore(all);
    return enrichEmployee(removed);
  });
}
