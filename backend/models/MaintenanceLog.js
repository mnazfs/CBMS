const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema({
  busNo: { 
    type: String, 
    required: true 
  },
  driverId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Driver', 
    required: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['ongoing', 'completed'],
    default: 'ongoing'
  },
  cost: { 
    type: Number,
    default: 0
  },
  receipt: {
    data: Buffer,
    contentType: String
  },
  date: { 
    type: Date, 
    default: Date.now 
  },
  completionDate: {
    type: Date
  }
});

module.exports = mongoose.model('MaintenanceLog', maintenanceLogSchema);