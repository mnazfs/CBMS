const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  credentialId: { type: mongoose.Schema.Types.ObjectId, ref: 'Credential', required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  designation: { type: String, required: true },
  phoneNo: { type: String, required: true },
  hasEPass: { type: Boolean, default: false },
  busStop: { type: String, required: true },
  photo: { type: Buffer, contentType: String }
});

module.exports = mongoose.model('Staff', staffSchema);