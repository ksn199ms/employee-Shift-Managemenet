const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const employeeRoutes = require('./routes/employeeRoutes');
const shiftRoutes = require('./routes/shiftRoutes');

const app = express();


app.use(bodyParser.json());

// Routes
app.use('/api/employees', employeeRoutes);
app.use('/api/shifts', shiftRoutes);

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/shift_management', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.log('Error connecting to MongoDB:', err));

// Start Server
app.listen(5000, () => {
  console.log('Server is running on port 5000');
});
