const Employee = require('../models/employeeModel');

exports.createEmployee = async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;
    const newEmployee = new Employee({ firstName, lastName, email });
    await newEmployee.save();
    res.status(201).json(newEmployee);
  } catch (error) {
    res.status(400).json({ message: 'Error creating employee', error });
  }
};

exports.getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    res.status(400).json({ message: 'Error fetching employee', error });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    const updatedEmployee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedEmployee);
  } catch (error) {
    res.status(400).json({ message: 'Error updating employee', error });
  }
};

exports.deactivateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    res.json(employee);
  } catch (error) {
    res.status(400).json({ message: 'Error deactivating employee', error });
  }
};


// List All Active Employees with Pagination
exports.listActiveEmployees = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  try {
    const employees = await Employee.find({ isActive: true })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    const totalEmployees = await Employee.countDocuments({ isActive: true });

    res.json({
      employees,
      totalEmployees,
      totalPages: Math.ceil(totalEmployees / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees', error });
  }
};
