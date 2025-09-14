const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  allocationId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusAllocation', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Credential', required: true },
});

module.exports = mongoose.model('Attendance', attendanceSchema);