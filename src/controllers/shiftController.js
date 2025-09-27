const Shift = require('../models/shiftModel');
const Employee = require('../models/employeeModel');

exports.createShift = async (req, res) => {
  const { employeeId, startTime, endTime } = req.body;

  const employee = await Employee.findById(employeeId);
  if (!employee || !employee.isActive) return res.status(400).json({ message: 'Employee not found or inactive' });

  // Check for overlapping shifts
  const overlappingShift = await Shift.find({
    employeeId,
    isDeleted: false,
    $or: [
      { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
    ]
  });

  if (overlappingShift.length > 0) {
    return res.status(409).json({ message: 'Shift overlaps with an existing shift' });
  }

  try {
    const shift = new Shift({ employeeId, startTime, endTime });
    await shift.save();
    res.status(201).json(shift);
  } catch (error) {
    res.status(400).json({ message: 'Error creating shift', error });
  }
};


exports.updateShift = async (req, res) => {
  const { id } = req.params;
  const { startTime, endTime } = req.body;

  try {
    const shift = await Shift.findById(id);
    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    // Check for overlapping shifts before updating
    const overlappingShift = await Shift.findOne({
      employeeId: shift.employeeId, // Check for the same employee
      isDeleted: false,
      _id: { $ne: id }, // Ensure we don't overlap the same shift
      $or: [
        { startTime: { $lt: new Date(endTime) }, endTime: { $gt: new Date(startTime) } }
      ]
    });

    if (overlappingShift) {
      return res.status(409).json({ message: 'Shift overlaps with an existing shift' });
    }

    // Update the shift details
    shift.startTime = new Date(startTime);
    shift.endTime = new Date(endTime);
    
    await shift.save();
    
    res.json(shift);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating shift', error });
  }
};


// Soft Delete Shift (Mark as deleted)
exports.deleteShift = async (req, res) => {
  const { id } = req.params;

  try {
    const shift = await Shift.findById(id);
    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }
    shift.isDeleted = true;
    await shift.save();

    res.json({ message: 'Shift successfully deleted (soft delete)', shift });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting shift', error });
  }
};

// Calculate Total Hours Worked for an Employee in a Date Range
exports.calculateTotalHours = async (req, res) => {
  const { id } = req.params;
  const { startDate, endDate } = req.query;

  try {
    // Ensure the employee exists
    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Calculate total hours worked in the given date range
    const shifts = await Shift.find({
      employeeId: id,
      startTime: { $gte: new Date(startDate) },
      endTime: { $lte: new Date(endDate) },
      isDeleted: false
    });

    let totalHours = 0;
    shifts.forEach(shift => {
      const hoursWorked = (new Date(shift.endTime) - new Date(shift.startTime)) / 1000 / 3600; // Convert ms to hours
      totalHours += hoursWorked;
    });

    res.json({ totalHours });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating total hours', error });
  }
};


exports.getEmployeeWithMostHours = async (req, res) => {
  const { month } = req.query;

  if (!month) {
    return res.status(400).json({ message: "Month is required in the format YYYY-MM" });
  }

  const startOfMonth = new Date(`${month}-01`);
  const endOfMonth = new Date(new Date(startOfMonth).setMonth(startOfMonth.getMonth() + 1));

  try {
    const employees = await Employee.find({ isActive: true });  
    let maxHours = 0;
    let topEmployee = null;


    const calculateTotalHours = async (employeeId, startDate, endDate) => {
  try {
    const shifts = await Shift.find({
      employeeId,
      startTime: { $gte: new Date(startDate) },
      endTime: { $lte: new Date(endDate) },
      isDeleted: false
    });

    let totalHours = 0;
    shifts.forEach(shift => {
      const hoursWorked = (new Date(shift.endTime) - new Date(shift.startTime)) / 1000 / 3600; // Convert ms to hours
      totalHours += hoursWorked;
    });
    return totalHours;
  } catch (error) {
    console.error("Error in calculateTotalHours:", error); 
    throw new Error('Error calculating total hours');  
  }
};


    for (const employee of employees) {
      const totalHours = await calculateTotalHours(employee._id, startOfMonth, endOfMonth);  // Call the function

      if (totalHours > maxHours) {
        maxHours = totalHours;
        topEmployee = employee;
      }
    }

    if (!topEmployee) {
      return res.status(404).json({ message: 'No employee worked in the given month' });
    }

    res.json({ employee: topEmployee, totalHours: maxHours });
  } catch (error) {
    console.error("Error in getEmployeeWithMostHours:", error); // Log the error details
    res.status(500).json({ message: 'Error calculating employee with most hours', error: error.message });
  }
};



exports.getShiftsByDateRange = async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    const shifts = await Shift.find({
      startTime: { $gte: new Date(startDate) },
      endTime: { $lte: new Date(endDate) },
      isDeleted: false
    });

    if (shifts.length === 0) {
      return res.status(404).json({ message: "No shifts found in the given date range" });
    }


    res.json(shifts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching shifts', error });
  }
};
