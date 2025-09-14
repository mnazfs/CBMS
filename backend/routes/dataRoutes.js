const express = require("express");
const router = express.Router();
const Bus = require("../models/Bus");
const Driver = require("../models/Driver");
const BusRoute = require("../models/BusRoute");
const BusAllocation = require("../models/BusAllocation");
const Notification = require("../models/Notification");
const BusPass = require("../models/BusPass");
const multer = require('multer');
const Student = require("../models/Student");
const PassValidity = require('../models/PassValidity');
const StudentAbsence = require('../models/StudentAbsence');
const telegramService = require('../services/telegramService');
const Credential = require('../models/Credential');
const BusStop = require('../models/BusStop');
const MaintenanceLog = require('../models/MaintenanceLog');
const mongoose = require('mongoose');
const BusTracking = require('../models/BusTracking');
const FuelBill = require('../models/FuelBill');
const Staff = require('../models/Staff');
const nodemailer = require('nodemailer'); // For sending emails
const DailyTicket = require("../models/DailyTicket");
// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Add this at the top of your file for debugging
const debug = (req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
};

router.use(debug); // Add this line to log all requests

// ✅ Fetch all notifications
router.get("/api/notifications", async (req, res) => {
  try {
    const notifications = await Notification.find();
    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: "Error fetching notifications" });
  }
});

// ✅ Add new notification
router.post("/api/notifications", async (req, res) => {
  try {
    const newNotification = new Notification({ message: req.body.message });
    await newNotification.save();
    
    // Send to Telegram
    await telegramService.sendMessage(`📢 ${req.body.message}`);
    
    res.status(201).json(newNotification);
  } catch (error) {
    res.status(500).json({ message: "Error creating notification" });
  }
});

// ✅ Delete notification
router.delete("/api/notifications/:id", async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting notification" });
  }
});

// ✅ Fetch available buses
router.get("/api/buses/available", async (req, res) => {
  try {
    console.log("Fetching available buses...");
    const buses = await Bus.find({ isAvailable: true });
    console.log("Found buses:", buses.length);
    res.json(buses);
  } catch (error) {
    console.error('Error fetching buses:', error);
    res.status(500).json({ message: "Error fetching buses" });
  }
});

// ✅ Fetch available drivers
router.get("/api/drivers/available", async (req, res) => {
  try {
    console.log("Fetching available drivers...");
    const drivers = await Driver.find({ isAvailable: true });
    console.log("Found drivers:", drivers.length);
    res.json(drivers);
  } catch (error) {
    console.error('Error fetching drivers:', error);
    res.status(500).json({ message: "Error fetching drivers" });
  }
});

// ✅ Fetch all routes
router.get("/api/routes", async (req, res) => {
  try {
    console.log("Fetching routes...");
    const routes = await BusRoute.find();
    console.log("Found routes:", routes.length);
    res.json(routes);
  } catch (error) {
    console.error('Error fetching routes:', error);
    res.status(500).json({ message: "Error fetching routes" });
  }
});

// ✅ Get specific route details
router.get('/api/routes/:id', async (req, res) => {
  try {
    const route = await BusRoute.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }
    res.json(route);
  } catch (error) {
    res.status(500).json({ message: "Error fetching route details" });
  }
});

// ✅ Update bus availability
router.put('/api/buses/:busNo/availability', async (req, res) => {
  try {
    const bus = await Bus.findOneAndUpdate(
      { busNo: req.params.busNo },
      { isAvailable: req.body.isAvailable },
      { new: true }
    );
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json(bus);
  } catch (error) {
    res.status(500).json({ message: "Error updating bus availability" });
  }
});

// ✅ Update driver availability
router.put('/api/drivers/:driverName/availability', async (req, res) => {
  try {
    const driver = await Driver.findOneAndUpdate(
      { fullName: req.params.driverName },
      { isAvailable: req.body.isAvailable },
      { new: true }
    );
    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: "Error updating driver availability" });
  }
});

// Helper function to create notification and send Telegram message
async function createNotification(message, type = 'info') {
  try {
    // Add emoji based on type
    let emoji = '📢'; // default info emoji
    switch(type) {
      case 'success':
        emoji = '✅';
        break;
      case 'warning':
        emoji = '⚠️';
        break;
      case 'error':
        emoji = '❌';
        break;
      case 'bus':
        emoji = '🚌';
        break;
    }

    // Create notification in database
    const notification = new Notification({ message: `${emoji} ${message}` });
    await notification.save();

    // Send Telegram message with emoji
    await telegramService.sendMessage(`${emoji} ${message}`);
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

// Manual allocation route
router.post("/api/allocations", async (req, res) => {
  try {
    const { busNo, driverName, route, startingTime } = req.body;
    
    // Get route details
    const routeDetails = await BusRoute.findById(route);
    if (!routeDetails) {
      return res.status(404).json({ message: "Route not found" });
    }

    // Determine time slot
    const timeSlot = parseInt(startingTime.split(':')[0]) < 12 ? 'morning' : 'evening';

    const newAllocation = new BusAllocation({
      busNo,
      driverName,
      from: routeDetails.startingPlace,
      destination: routeDetails.destination,
      startingTime,
      allocationType: 'Manual',
      timeSlot
    });

    // Update bus and driver availability
    await Bus.findOneAndUpdate({ busNo }, { isAvailable: false });
    await Driver.findOneAndUpdate({ fullName: driverName }, { isAvailable: false });

    await newAllocation.save();

    // Create notification and send Telegram message
    await createNotification(
      `Bus ${busNo} allocated to route ${routeDetails.startingPlace} → ${routeDetails.destination} at ${startingTime}`,
      'bus'
    );

    res.status(201).json(newAllocation);
  } catch (error) {
    res.status(500).json({ message: "Error creating allocation" });
  }
});

// Automated allocation route
router.post("/api/allocations/automated", async (req, res) => {
  try {
    const { timeSlot } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    console.log(`Starting automated allocation for ${timeSlot}`);

    // Get available buses and drivers
    const availableBuses = await Bus.find({ isAvailable: true }).sort({ seatCapacity: -1 });
    const availableDrivers = await Driver.find({ isAvailable: true });
    console.log(`Found ${availableBuses.length} available buses and ${availableDrivers.length} available drivers`);

    // Get routes
    const routes = await BusRoute.find(
      timeSlot === 'morning' 
        ? { destination: 'College' }
        : { startingPlace: 'College' }
    );
    console.log(`Found ${routes.length} routes for ${timeSlot} slot`);

    // Create allocations
    const allocations = [];
    const defaultTime = timeSlot === 'morning' ? '07:30' : '15:30';

    // Check each route for bus stops with students
    for (const route of routes) {
      let totalStudents = 0;

      // Calculate total students for this route
      for (const stop of route.stops) {
        const busStop = await BusStop.findOne({ stopName: stop });
        if (busStop && busStop.count > 0) {
          totalStudents += busStop.count;
        }
      }

      if (totalStudents > 0) {
        // Get first available bus and driver
        const bus = availableBuses.shift();
        const driver = availableDrivers.shift();

        if (bus && driver) {
          // Create allocation
          const allocation = new BusAllocation({
            busNo: bus.busNo,
            driverName: driver.fullName,
            from: route.startingPlace,
            destination: route.destination,
            startingTime: defaultTime,
            numberOfStudents: totalStudents,
            allocationType: 'Automated',
            timeSlot,
            date: today
          });

          await allocation.save();
          allocations.push(allocation);

          // Update availability
          await Bus.findByIdAndUpdate(bus._id, { isAvailable: false });
          await Driver.findByIdAndUpdate(driver._id, { isAvailable: false });

          // Create notification and send Telegram message
          await createNotification(
            `Bus ${bus.busNo} allocated to route ${route.startingPlace} → ${route.destination} at ${defaultTime}`,
            'bus'
          );

          console.log(`Allocated bus ${bus.busNo} for ${totalStudents} students (capacity: ${bus.seatCapacity})`);
        } else {
          await createNotification(
            `Warning: Could not allocate bus for ${totalStudents} students due to no available buses or drivers`,
            'warning'
          );
        }
      }
    }

    console.log(`Completed automated allocation. Created ${allocations.length} allocations`);
    res.json({ message: "Automated allocation completed", allocations });
  } catch (error) {
    console.error("Error in automated allocation:", error);
    await createNotification(`Error in automated allocation: ${error.message}`, 'error');
    res.status(500).json({ message: "Error in automated allocation" });
  }
});

// Get all allocations
router.get("/api/allocations", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const allocations = await BusAllocation.find({
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }).sort({ timeSlot: 1, startingTime: 1 });

    res.json(allocations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching allocations" });
  }
});

// Delete allocation
router.delete("/api/allocations/:id", async (req, res) => {
  try {
    const allocation = await BusAllocation.findById(req.params.id);
    if (!allocation) {
      return res.status(404).json({ message: "Allocation not found" });
    }

    // Reset bus and driver availability
    await Bus.findOneAndUpdate({ busNo: allocation.busNo }, { isAvailable: true });
    await Driver.findOneAndUpdate({ fullName: allocation.driverName }, { isAvailable: true });

    await BusAllocation.findByIdAndDelete(req.params.id);
    
    res.json({ message: "Allocation deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting allocation" });
  }
});

// ✅ Mark student absence
router.post("/api/student/mark-absence", async (req, res) => {
  try {
    const { studentId, dates } = req.body;
    
    const student = await Student.findById(studentId);
    const absenceRecords = dates.map(date => ({
      studentId,
      date: new Date(date),
      isAbsent: true
    }));

    await StudentAbsence.insertMany(absenceRecords);
    
    if (student) {
      const dateStr = dates.map(d => new Date(d).toLocaleDateString()).join(', ');
    }
    
    res.status(201).json({ message: "Absence marked successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error marking absence" });
  }
});

router.get('/api/buspasses/:userId', async (req, res) => {
  console.log("User ID at backend:", req.params.userId);
  try {
    
    // Find bus pass and log the query
    const busPass = await BusPass.findOne({ userId: req.params.userId });
    console.log("Bus pass query result:", busPass); // Log what was found

    // Log the actual query being made
    console.log("Query conditions:", { userId: req.params.userId });
    
    if (!busPass) {
      console.log("No bus pass found for this userId"); // Log when no bus pass found
      return res.status(404).json({ message: "No bus pass found" });
    }
    
    res.json(busPass);
  } catch (error) {
    console.error('Error in bus pass check:', error);
    res.status(500).json({ message: "Error checking bus pass", error: error.message });
  }
});

// Update student details route
router.put('/api/students/update/:id', async (req, res) => {
    try {
        console.log("Updating student with ID:", req.params.id); // Debug log
        console.log("Update data:", req.body); // Debug log

        const { email, phoneNo } = req.body;
        
        if (!email || !phoneNo) {
            return res.status(400).json({ message: "Email and phone number are required" });
        }

        const student = await Student.findOne({ credentialId: req.params.id });
        
        if (!student) {
            console.log("Student not found"); // Debug log
            return res.status(404).json({ message: "Student not found" });
        }

        student.email = email;
        student.phoneNo = phoneNo;
        await student.save();

        console.log("Student updated successfully:", student); // Debug log
        res.json(student);
    } catch (error) {
        console.error('Error updating student:', error);
        res.status(500).json({ message: "Error updating student details", error: error.message });
    }
});

// Photo upload route
router.put('/api/students/photo/:id', upload.single('photo'), async (req, res) => {
    try {
        console.log("Uploading photo for student ID:", req.params.id); // Debug log
        console.log("File details:", req.file); // Debug log

        if (!req.file) {
            return res.status(400).json({ message: "No photo uploaded" });
        }

        const student = await Student.findOne({ credentialId: req.params.id });

        if (!student) {
            console.log("Student not found"); // Debug log
            return res.status(404).json({ message: "Student not found" });
        }

        student.photo = {
            data: req.file.buffer,
            contentType: req.file.mimetype
        };
        await student.save();

        console.log("Photo uploaded successfully"); // Debug log
        res.json({ message: "Photo uploaded successfully" });
    } catch (error) {
        console.error('Error uploading photo:', error);
        res.status(500).json({ message: "Error uploading photo", error: error.message });
    }
});

// Get photo route
router.get('/api/students/photo/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student || !student.photo || !student.photo.data) {
            return res.status(404).json({ message: "Photo not found" });
        }

        res.set('Content-Type', student.photo.contentType);
        res.send(student.photo.data);
    } catch (error) {
        console.error('Error retrieving photo:', error);
        res.status(500).json({ message: "Error retrieving photo", error: error.message });
    }
});

// Get current pass validity
router.get('/api/pass-validity', async (req, res) => {
  try {
    const validity = await PassValidity.findOne().sort({ createdAt: -1 });
    res.json(validity || { validUpto: null });
  } catch (error) {
    res.status(500).json({ message: "Error fetching pass validity" });
  }
});

// Set pass validity
router.post('/api/pass-validity', async (req, res) => {
  try {
    const newValidity = new PassValidity({ validUpto: req.body.validUpto });
    await newValidity.save();
    
    const validityDate = new Date(req.body.validUpto).toLocaleDateString();
    await createNotification(`Bus pass validity updated to ${validityDate}`, 'info');
    
    res.status(201).json(newValidity);
  } catch (error) {
    res.status(500).json({ message: "Error setting pass validity" });
  }
});

// Add this near your other routes
router.post("/api/test-notification", async (req, res) => {
  try {
    await createNotification("🚌 Test notification from CBMS System");
    res.json({ message: "Test notification sent" });
  } catch (error) {
    res.status(500).json({ message: "Error sending test notification" });
  }
});

// Add Telegram status endpoint
router.get("/api/telegram/status", (req, res) => {
  const connectionInfo = telegramService.getConnectionInfo();
  res.json(connectionInfo);
});

// POST route to apply for a bus pass
router.post("/api/buspass/apply", async (req, res) => {
  const { id, firstName, lastName, universityRegNo, admissionNo } = req.body;

  try {
    // Find the student by ID
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Create a new BusPass
    const newBusPass = new BusPass({
      firstName,
      lastName,
      universityRegNo,
      admissionNo,
    });

    // Save the BusPass
    await newBusPass.save();

    // Update the student's hasEPass field to true
    student.hasEPass = true;
    await student.save();

    // Increment the count for the student's bus stop
    await BusStop.findOneAndUpdate(
      { stopName: student.busStop },
      { $inc: { count: 1 } }
    );

    res.status(201).json({ message: 'Bus pass applied successfully. Login again to see bus pass', busPass: newBusPass });
  } catch (error) {
    console.error('Error applying for bus pass:', error);
    res.status(500).json({ message: 'Error applying for bus pass', error });
  }
});

// Fetch all bus pass details
router.get('/api/buspasses', async (req, res) => {
  try {
    const busPasses = await BusPass.find();
    res.json(busPasses);
  } catch (error) {
    console.error("Error fetching bus passes:", error);
    res.status(500).json({ message: "Failed to fetch bus passes" });
  }
});

// Register a new student
router.post('/api/register', async (req, res) => {
  const { fName, lName, admNo, branch, yrStd, uniReg, username, password, phone, busStop, email } = req.body;

  // Validate input
  if (!fName || !lName || !admNo || !branch || !yrStd || !uniReg || !username || !password || !phone || !email) {
    return res.status(400).json({ message: "All fields are required." });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format." });
  }

  try {
    // Create a new credential
    const newCredential = new Credential({
      username,
      password,
      role: 'student',
    });

    // Save the credential
    await newCredential.save();

    // Create a new student
    const newStudent = new Student({
      admissionNo: admNo,
      firstName: fName,
      lastName: lName,
      branch,
      email: email, // Use the provided email instead of username
      universityRegNo: uniReg,
      phoneNo: phone,
      credentialId: newCredential._id,
      busStop,
    });

    // Save the student
    await newStudent.save();

    res.status(201).json({ message: "Student registered successfully!" });
  } catch (error) {
    console.error("Error registering student:", error);
    res.status(500).json({ message: "Failed to register student." });
  }
});

// Register a new staff member
router.post('/api/register-staff', upload.single('photo'), async (req, res) => {
  const { fName, lName, designation, username, password, phone, email, busStop, hasEPass } = req.body;

  // Validate input
  if (!fName || !lName || !designation || !username || !password || !phone || !email || !busStop) {
    return res.status(400).json({ message: "All fields are required." });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format." });
  }

  // Check if photo is provided
  if (!req.file) {
    return res.status(400).json({ message: "Photo upload is required." });
  }

  try {
    // Create a new credential
    const newCredential = new Credential({
      username,
      password,
      role: 'staff', // Set the role as staff
    });

    // Save the credential
    await newCredential.save();

    // Create a new staff member
    const newStaff = new Staff({
      firstName: fName,
      lastName: lName,
      designation,
      email,
      phoneNo: phone,
      busStop,
      hasEPass: hasEPass === 'true', // Convert to boolean
      credentialId: newCredential._id, // Link to the credential
      photo: {
        data: req.file.buffer,
        contentType: req.file.mimetype
      }
    });

    // Save the staff member
    await newStaff.save();

    res.status(201).json({ message: "Staff registered successfully!" });
  } catch (error) {
    console.error("Error registering staff:", error);
    res.status(500).json({ message: "Failed to register staff." });
  }
});

router.get('/api/busstops', async (req, res) => {
  try {
    const busStops = await BusStop.find();
    res.json(busStops);
  } catch (error) {
    console.error("Error fetching bus stops:", error);
    res.status(500).json({ message: "Failed to fetch bus stops" });
  }
});

// Fetch ongoing maintenance logs
router.get("/api/maintenance/ongoing", async (req, res) => {
  try {
    const maintenance = await MaintenanceLog.find({ status: 'ongoing' })
      .populate('driverId', 'fullName')
      .populate('busNo', 'busNo')  // Ensure this is correct if you need bus details
      .sort({ date: -1 });
    
    res.json(maintenance);
  } catch (error) {
    console.error('Error fetching ongoing maintenance:', error);
    res.status(500).json({ message: "Error fetching ongoing maintenance" });
  }
});

// Get maintenance logs for a specific driver
router.get("/api/maintenance/driver/:driverId", async (req, res) => {
    try {
        const { driverId } = req.params;
        
        if (!driverId || !mongoose.Types.ObjectId.isValid(driverId)) {
            return res.status(400).json({ 
                message: "Invalid driver ID",
                receivedId: driverId
            });
        }

        const maintenanceLogs = await MaintenanceLog.find({ 
            driverId: driverId 
        })
        .sort({ date: -1 })
        .populate('busNo', 'busNo');

        res.json(maintenanceLogs);
    } catch (error) {
        console.error('Error fetching maintenance logs:', error);
        res.status(500).json({ 
            message: "Error fetching maintenance logs",
            error: error.message
        });
    }
});

// Create new maintenance log
router.post("/api/maintenance", async (req, res) => {
    try {
        const { driverId, busNo, description } = req.body;
        
        if (!description || !driverId || !busNo) {
            return res.status(400).json({ 
                message: "Missing required fields",
                received: { description, driverId, busNo }
            });
        }

        // Validate driverId
        if (!mongoose.Types.ObjectId.isValid(driverId)) {
            return res.status(400).json({ 
                message: "Invalid driver ID format" 
            });
        }

        // Create new maintenance log
        const newMaintenanceLog = new MaintenanceLog({
            busNo,
            driverId,
            description,
            status: 'ongoing',
            date: new Date()
        });

        await newMaintenanceLog.save();

        // Set bus availability to false
        await Bus.findOneAndUpdate(
            { busNo: busNo },
            { isAvailable: false }
        );

        // Create notification
        await createNotification(
            `🔧 Bus ${busNo} is undergoing maintenance`,
            'info'
        );

        res.status(201).json(newMaintenanceLog);
    } catch (error) {
        console.error('Error creating maintenance log:', error);
        res.status(500).json({ 
            message: "Error creating maintenance log",
            error: error.message 
        });
    }
});

// Complete maintenance with cost and receipt
router.put("/api/maintenance/:id/complete", upload.single('receipt'), async (req, res) => {
    try {
        const { cost } = req.body;
        
        if (!cost) {
            return res.status(400).json({ 
                message: "Maintenance cost is required" 
            });
        }

        const maintenance = await MaintenanceLog.findById(req.params.id);
        
        if (!maintenance) {
            return res.status(404).json({ message: "Maintenance log not found" });
        }

        // Update maintenance log
        maintenance.status = 'completed';
        maintenance.cost = parseFloat(cost);
        maintenance.completionDate = new Date();

        // Add receipt if provided
        if (req.file) {
            maintenance.receipt = {
                data: req.file.buffer,
                contentType: req.file.mimetype
            };
        }

        await maintenance.save();

        // Update bus availability to true
        await Bus.findOneAndUpdate(
            { busNo: maintenance.busNo },
            { isAvailable: true }
        );

        // Create notification for completed maintenance
        await createNotification(
            `✅ Maintenance completed for Bus ${maintenance.busNo}`,
            'success'
        );

        res.json(maintenance);
    } catch (error) {
        console.error('Error completing maintenance:', error);
        res.status(500).json({ 
            message: "Error completing maintenance",
            error: error.message 
        });
    }
});

// Get maintenance receipt
router.get("/api/maintenance/:id/receipt", async (req, res) => {
    try {
        const maintenance = await MaintenanceLog.findById(req.params.id);
        
        if (!maintenance || !maintenance.receipt || !maintenance.receipt.data) {
            return res.status(404).json({ message: "Receipt not found" });
        }

        res.set('Content-Type', maintenance.receipt.contentType);
        res.send(maintenance.receipt.data);
    } catch (error) {
        res.status(500).json({ message: "Error fetching receipt" });
    }
});

// Get driver profile
router.get("/api/drivers/:driverId", async (req, res) => {
  try {
    const driver = await Driver.findOne({ 
      credentialId: req.params.driverId 
    });
    
    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }
    
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: "Error fetching driver profile" });
  }
});

// Update driver profile
router.put("/api/drivers/:driverId", async (req, res) => {
  try {
    const { phoneNo } = req.body;
    const driver = await Driver.findOneAndUpdate(
      { credentialId: req.params.driverId },
      { phoneNo },
      { new: true }
    );
    
    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }
    
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: "Error updating driver profile" });
  }
});

// Get allocations for a specific driver
router.get("/api/allocations/driver/:driverName", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const driverAllocations = await BusAllocation.find({
      driverName: req.params.driverName,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    }).sort({ timeSlot: 1, startingTime: 1 });

    res.json(driverAllocations);
  } catch (error) {
    console.error('Error fetching driver allocations:', error);
    res.status(500).json({ message: "Error fetching driver allocations" });
  }
});

// Start bus journey
router.post("/api/tracking/start", async (req, res) => {
  try {
    const { busAllocationId, startingStop } = req.body;
    
    const tracking = new BusTracking({
      busAllocationId,
      currentStop: startingStop,
      status: 'in_progress',
      startTime: new Date()
    });
    
    await tracking.save();
    
    await createNotification(
      `🚌 Bus journey started from ${startingStop}`,
      'info'
    );
    
    res.status(201).json(tracking);
  } catch (error) {
    res.status(500).json({ message: "Error starting bus tracking" });
  }
});

// Scan passenger QR code
router.post("/api/tracking/scan", async (req, res) => {
  try {
    const { trackingId, qrData, busStop } = req.body;
    
    // Parse QR data
    const { userId, userType } = JSON.parse(qrData);
    
    const tracking = await BusTracking.findById(trackingId);
    if (!tracking) {
      return res.status(404).json({ message: "Tracking session not found" });
    }
    
    // Add scanned passenger
    tracking.scannedPassengers.push({
      userId,
      userType,
      busStop,
      scanTime: new Date()
    });
    
    // Update current stop
    tracking.currentStop = busStop;
    tracking.lastUpdated = new Date();
    
    await tracking.save();
    
    res.json(tracking);
  } catch (error) {
    res.status(500).json({ message: "Error scanning passenger" });
  }
});

// Complete bus journey
router.post("/api/tracking/complete", async (req, res) => {
  try {
    const { trackingId } = req.body;
    
    const tracking = await BusTracking.findById(trackingId);
    if (!tracking) {
      return res.status(404).json({ message: "Tracking session not found" });
    }
    
    tracking.status = 'completed';
    tracking.completionTime = new Date();
    await tracking.save();
    
    await createNotification(
      `🏁 Bus journey completed at ${tracking.currentStop}`,
      'info'
    );
    
    res.json(tracking);
  } catch (error) {
    res.status(500).json({ message: "Error completing bus tracking" });
  }
});

// Get current tracking status
router.get("/api/tracking/:busAllocationId", async (req, res) => {
  try {
    const tracking = await BusTracking.findOne({
      busAllocationId: req.params.busAllocationId,
      status: { $ne: 'completed' }
    }).populate('busAllocationId');
    
    res.json(tracking);
  } catch (error) {
    res.status(500).json({ message: "Error fetching tracking status" });
  }
});

// Create a new fuel bill
router.post('/api/fuel-bills', upload.single('receipt'), async (req, res) => {
  try {
    const { busNo, fuellingTime, driverName, amount } = req.body;

    // Validate required fields
    if (!busNo || !fuellingTime || !driverName || !amount) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newFuelBill = new FuelBill({
      busNo,
      fuellingTime: new Date(fuellingTime),
      driverName,
      amount,
    });

    if (req.file) {
      newFuelBill.receipt = {
        data: req.file.buffer,
        contentType: req.file.mimetype,
      };
    }

    await newFuelBill.save();
    res.status(201).json(newFuelBill);
  } catch (error) {
    console.error('Error creating fuel bill:', error);
    res.status(500).json({ message: 'Error creating fuel bill' });
  }
});

// Fetch all fuel bills sorted by fuelling time (latest first)
router.get('/api/fuel-bills', async (req, res) => {
  try {
    const fuelBills = await FuelBill.find().sort({ fuellingTime: -1 });
    res.json(fuelBills);
  } catch (error) {
    console.error('Error fetching fuel bills:', error);
    res.status(500).json({ message: 'Error fetching fuel bills' });
  }
});

// Fetch a specific fuel bill receipt
router.get('/api/fuel-bills/:id/receipt', async (req, res) => {
  try {
    const fuelBill = await FuelBill.findById(req.params.id);
    if (!fuelBill || !fuelBill.receipt || !fuelBill.receipt.data) {
      return res.status(404).json({ message: 'Receipt not found' });
    }

    res.set('Content-Type', fuelBill.receipt.contentType);
    res.send(fuelBill.receipt.data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching receipt' });
  }
});

// Fetch all buses
router.get('/api/buses', async (req, res) => {
  try {
    const buses = await Bus.find();
    res.json(buses);
  } catch (error) {
    console.error('Error fetching buses:', error);
    res.status(500).json({ message: 'Error fetching buses' });
  }
});

// Fetch all maintenance logs sorted by date (latest first)
router.get('/api/maintenance-logs', async (req, res) => {
  try {
    const maintenanceLogs = await MaintenanceLog.find().sort({ date: -1 });
    res.json(maintenanceLogs);
  } catch (error) {
    console.error('Error fetching maintenance logs:', error);
    res.status(500).json({ message: 'Error fetching maintenance logs' });
  }
});

// Fetch student by ID
router.get('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: "Error fetching student data" });
  }
});

// Endpoint to handle password reset requests
router.post('/api/auth/forgot-password', async (req, res) => {
    const { contact } = req.body;

    try {
        console.log('Received password reset request for email:', contact);

        // Find the student by email only
        const student = await Student.findOne({ email: contact });

        if (!student) {
            console.log('No account found with that email.');
            return res.status(404).json({ error: "No account found with that email." });
        }

        // Generate a password reset token (for simplicity, using a random string)
        const resetToken = Math.random().toString(36).substring(2);
        console.log('Generated reset token:', resetToken);

        // Send the reset token via email
        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: 'cbms.customercare@gmail.com',
                pass: 'cbms@geci2025'
            }
        });

        const mailOptions = {
            from: 'cbms.customercare@gmail.com',
            to: student.email,
            subject: 'Password Reset Request',
            text: `Use this token to reset your password: ${resetToken}`
        };

        await transporter.sendMail(mailOptions);
        console.log('Password reset email sent successfully.');

        res.json({ message: "Password reset link sent to your email." });
    } catch (error) {
        console.error('Error handling password reset request:', error);
        res.status(500).json({ error: "Internal server error." });
    }
});

// Update starting time of an allocation
router.put("/api/allocations/:id", async (req, res) => {
  const { startingTime } = req.body;

  try {
    const allocation = await BusAllocation.findById(req.params.id);
    if (!allocation) {
      return res.status(404).json({ message: "Allocation not found" });
    }

    allocation.startingTime = startingTime;
    await allocation.save();

    // Create a notification
    const notification = new Notification({
      message: `Starting time for bus ${allocation.busNo} has been updated to ${startingTime}.`
    });
    await notification.save();

    res.json({ message: "Starting time updated successfully." });
  } catch (error) {
    console.error("Error updating starting time:", error);
    res.status(500).json({ message: "Error updating starting time" });
  }
});

// Create a daily ticket request
router.post("/api/daily-tickets", upload.single('receipt'), async (req, res) => {
  try {
    const { staffId, date } = req.body;
    const receipt = req.file;

    const newTicket = new DailyTicket({
      staffId,
      date,
      receipt: {
        data: receipt.buffer,
        contentType: receipt.mimetype
      }
    });

    await newTicket.save();
    res.status(201).json({ message: "Daily ticket request created successfully." });
  } catch (error) {
    console.error("Error creating daily ticket request:", error);
    res.status(500).json({ message: "Error creating daily ticket request." });
  }
});

// Fetch all daily ticket requests
router.get("/api/daily-tickets", async (req, res) => {
  try {
    const requests = await DailyTicket.find().populate('staffId', 'firstName lastName designation');
    res.json(requests);
  } catch (error) {
    console.error("Error fetching daily ticket requests:", error);
    res.status(500).json({ message: "Error fetching daily ticket requests." });
  }
});

// Approve a daily ticket request
router.put("/api/daily-tickets/:id/approve", async (req, res) => {
  try {
    const ticket = await DailyTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    ticket.confirmed = true;
    await ticket.save();

    // Update the staff's hasEPass attribute
    await Staff.findByIdAndUpdate(ticket.staffId, { hasEPass: true });

    res.json({ message: "Ticket approved successfully." });
  } catch (error) {
    console.error("Error approving ticket:", error);
    res.status(500).json({ message: "Error approving ticket." });
  }
});

// Get receipt for a daily ticket request
router.get("/api/daily-tickets/:id/receipt", async (req, res) => {
  try {
    const ticket = await DailyTicket.findById(req.params.id);
    if (!ticket || !ticket.receipt || !ticket.receipt.data) {
      return res.status(404).json({ message: "Receipt not found" });
    }

    res.set('Content-Type', ticket.receipt.contentType);
    res.send(ticket.receipt.data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching receipt" });
  }
});

// Add this error handling middleware
router.use((err, req, res, next) => {
  console.error('Route Error:', err);
  res.status(500).json({
    error: true,
    message: err.message,
    path: req.path
  });
});

router.get('/api/staff/:id', async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: "Error fetching staff data" });
  }
});

module.exports = router;

