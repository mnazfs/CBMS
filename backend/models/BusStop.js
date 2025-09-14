const mongoose = require('mongoose');

const busStopSchema = new mongoose.Schema({
  stopName: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 }
});

module.exports = mongoose.model('BusStop', busStopSchema);