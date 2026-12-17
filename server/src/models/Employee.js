import mongoose from 'mongoose';
import {
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
  EMPLOYEE_STATUSES,
  WORK_MODES,
} from '../constants/workforce.js';

const auditEntrySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    timestamp: { type: String, required: true },
    action: { type: String, required: true },
    field: { type: String, default: 'profile' },
    previousValue: { type: String, default: null },
    newValue: { type: String, default: null },
    note: { type: String, default: '' },
    actor: { type: String, default: 'HR Operations' },
  },
  { _id: false }
);

const employeeSchema = new mongoose.Schema(
  {
    employeeCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    workEmail: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      enum: DEPARTMENTS,
    },
    designation: {
      type: String,
      required: true,
      trim: true,
    },
    employmentType: {
      type: String,
      required: true,
      enum: EMPLOYMENT_TYPES,
      default: 'Full-Time',
    },
    workMode: {
      type: String,
      required: true,
      enum: WORK_MODES,
      default: 'Hybrid',
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    baseSalaryINR: {
      type: Number,
      required: true,
      min: 1,
    },
    performanceRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 4.0,
    },
    joiningDate: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: EMPLOYEE_STATUSES,
      default: 'Active',
    },
    skills: {
      type: [String],
      default: [],
    },
    reportingManager: {
      type: String,
      required: true,
      trim: true,
    },
    auditTrail: {
      type: [auditEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

employeeSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const EmployeeModel =
  mongoose.models.Employee || mongoose.model('Employee', employeeSchema);
