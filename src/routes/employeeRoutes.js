const express = require('express');
const router = express.Router();
const { 
  createEmployee, 
  updateEmployee, 
  deactivateEmployee, 
  getEmployee, 
  listActiveEmployees
} = require('../controllers/employeeController');


router.post('/', createEmployee);
router.put('/:id', updateEmployee);
router.patch('/:id/deactivate', deactivateEmployee);
router.get('/:id', getEmployee);
router.get('/', listActiveEmployees); 

module.exports = router;
