const mongoose = require("mongoose");

const busAllocationSchema = new mongoose.Schema({
  busNo: { type: String, required: true },
  driverName: { type: String, required: true },
  from: { type: String, required: true },
  destination: { type: String, required: true },
  startingTime: { type: String, required: true },
  numberOfStudents: { type: Number, default: 0 },
  studentsAttended: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }],
  allocationType: {
    type: String,
    enum: ['Manual', 'Automated'],
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  timeSlot: {
    type: String,
    enum: ['morning', 'evening'],
    required: true
  }
});

module.exports = mongoose.model("BusAllocation", busAllocationSchema);
