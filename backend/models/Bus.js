const mongoose = require("mongoose");

const busSchema = new mongoose.Schema({
  busNo: { type: String, required: true, unique: true },
  registrationNo: { type: String, required: true, unique: true },
  seatCapacity: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true }, // ✅ New field to track availability
});

module.exports = mongoose.model("Bus", busSchema);
