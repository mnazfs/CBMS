const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  credentialId: { type: mongoose.Schema.Types.ObjectId, ref: 'Credential', required: true },
  admissionNo: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  branch: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  universityRegNo: { type: String, required: true, unique: true },
  phoneNo: { type: String, required: true },
  photo: { type: Buffer, contentType: String },
  hasEPass: { 
    type: Boolean, 
    default: false 
  },
  busStop: { type: String, required: true }
});

module.exports = mongoose.model('Student', studentSchema);