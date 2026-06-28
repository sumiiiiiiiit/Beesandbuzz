const mongoose = require('mongoose');

const BarberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialty: { type: String, required: true },
  imageUrl: { type: String, required: true },
  status: { type: String, enum: ['Present', 'On Leave', 'Absent'], default: 'Present' }
}, { timestamps: true });

module.exports = mongoose.model('Barber', BarberSchema);
