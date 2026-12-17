import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  listEmployees,
  updateEmployee,
} from '../repositories/employeeRepository.js';
import { ValidationError } from '../utils/validation.js';

function handleControllerError(res, error) {
  if (error instanceof ValidationError) {
    return res.status(error.statusCode).json({
      error: error.message,
      errors: error.errors,
    });
  }

  if (error?.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0] || 'record';
    return res.status(409).json({
      error: `Duplicate ${duplicateField} detected. It must be unique.`,
      errors: { [duplicateField]: `This ${duplicateField} is already in use.` },
    });
  }

  if (error?.name === 'ValidationError') {
    return res.status(400).json({
      error: error.message || 'Validation failed.',
    });
  }

  console.error('[API Error]', error);
  return res.status(500).json({
    error: 'An unexpected server error occurred while processing the workforce request.',
  });
}

export async function getAllEmployees(req, res) {
  try {
    const result = await listEmployees(req.query);
    return res.status(200).json(result);
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function getSingleEmployee(req, res) {
  try {
    const employee = await getEmployeeById(req.params.id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee record not found.' });
    }
    return res.status(200).json({ employee });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function createNewEmployee(req, res) {
  try {
    const employee = await createEmployee(req.body);
    return res.status(201).json({
      message: 'Employee onboarded successfully.',
      employee,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function updateExistingEmployee(req, res) {
  try {
    const employee = await updateEmployee(req.params.id, req.body);
    if (!employee) {
      return res.status(404).json({ error: 'Employee record not found.' });
    }
    return res.status(200).json({
      message: 'Employee profile updated successfully.',
      employee,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function removeEmployee(req, res) {
  try {
    const deleted = await deleteEmployee(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Employee record not found.' });
    }
    return res.status(200).json({
      message: `Employee ${deleted.fullName} (${deleted.employeeCode}) removed.`,
      id: deleted.id,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}
