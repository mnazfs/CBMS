const mongoose = require('mongoose');

const dailyTicketSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  date: { type: Date, required: true },
  receipt: { data: Buffer, contentType: String },
  confirmed: { type: Boolean, default: false }
});

module.exports = mongoose.model('DailyTicket', dailyTicketSchema);