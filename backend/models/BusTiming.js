const mongoose = require('mongoose');

const busTimingSchema = new mongoose.Schema({
  routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusRoute', required: true },
  stopId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusStop', required: true },
  reachingTime: { type: Date, required: true },
});

module.exports = mongoose.model('BusTiming', busTimingSchema);