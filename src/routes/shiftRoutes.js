const express = require('express');
const router = express.Router();
const {
  createShift,
  getShiftsByDateRange,
  updateShift,
  deleteShift,
  getEmployeeWithMostHours,
  calculateTotalHours
} = require('../controllers/shiftController');


router.post('/', createShift);
router.put('/:id', updateShift);
router.delete('/:id', deleteShift);
router.get('/', getShiftsByDateRange);
router.get('/employee/:id/total-hours', calculateTotalHours);
router.get('/employee/most-hours', getEmployeeWithMostHours); 
module.exports = router;
