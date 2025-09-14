const mongoose = require('mongoose');

const passValiditySchema = new mongoose.Schema({
  validUpto: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('PassValidity', passValiditySchema);