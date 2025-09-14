const mongoose = require('mongoose');

const studentAbsenceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  date: { type: Date, required: true },
  isAbsent: { type: Boolean, default: true }
});

// Compound index to ensure unique entries per student per date
studentAbsenceSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('StudentAbsence', studentAbsenceSchema);