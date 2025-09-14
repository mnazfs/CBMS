const mongoose = require('mongoose');

const automatedAllocationSchema = new mongoose.Schema({
  timeSlot: {
    type: String,
    enum: ['morning', 'evening'],
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  results: {
    type: Object,
    default: {}
  }
}, { timestamps: true });

module.exports = mongoose.model('AutomatedAllocation', automatedAllocationSchema); 