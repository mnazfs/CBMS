const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema({
  credentialId: { type: mongoose.Schema.Types.ObjectId, ref: "Credential", required: true },
  fullName: { type: String, required: true },
  licence: { type: String, required: true, unique: true },
  phoneNo: { type: String, required: true },
  isAvailable: { type: Boolean, default: true }, // ✅ New field to track availability
});

module.exports = mongoose.model("Driver", driverSchema);
