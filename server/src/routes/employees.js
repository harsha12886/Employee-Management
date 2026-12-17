import { Router } from 'express';
import {
  createNewEmployee,
  getAllEmployees,
  getSingleEmployee,
  removeEmployee,
  updateExistingEmployee,
} from '../controllers/employeeController.js';

const router = Router();

router.get('/', getAllEmployees);
router.get('/:id', getSingleEmployee);
router.post('/', createNewEmployee);
router.put('/:id', updateExistingEmployee);
router.delete('/:id', removeEmployee);

export default router;
