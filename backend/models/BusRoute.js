const mongoose = require('mongoose');

const busRouteSchema = new mongoose.Schema({
  startingPlace: { type: String, required: true },
  destination: { type: String, required: true },
  stops: { type: [String], required: true }
});

module.exports = mongoose.model('BusRoute', busRouteSchema);