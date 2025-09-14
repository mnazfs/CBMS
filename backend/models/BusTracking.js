const mongoose = require('mongoose');

const busTrackingSchema = new mongoose.Schema({
  busAllocationId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'BusAllocation', 
    required: true 
  },
  currentStop: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  scannedPassengers: [{
    userId: { 
      type: mongoose.Schema.Types.ObjectId,
      required: true 
    },
    userType: { 
      type: String, 
      enum: ['student', 'staff'],
      required: true 
    },
    busStop: { 
      type: String, 
      required: true 
    },
    scanTime: { 
      type: Date, 
      default: Date.now 
    }
  }],
  startTime: Date,
  completionTime: Date,
  lastUpdated: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('BusTracking', busTrackingSchema); 