const mongoose = require('mongoose');

const FuelBillSchema = new mongoose.Schema({
  busNo: {
    type: String,
    required: true,
  },
  fuellingTime: {
    type: Date,
    required: true,
  },
  driverName: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  receipt: {
    data: Buffer,
    contentType: String,
  },
});

module.exports = mongoose.model('FuelBill', FuelBillSchema);