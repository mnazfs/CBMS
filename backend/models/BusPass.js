const mongoose = require('mongoose');

const busPassSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  universityRegNo: {
    type: String,
    required: true
  },
  admissionNo: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('BusPass', busPassSchema);