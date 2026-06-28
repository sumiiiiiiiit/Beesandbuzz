const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerPhone: { type: String, required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  services: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true }],
  barber: { type: mongoose.Schema.Types.ObjectId, ref: 'Barber', required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  time: { type: String, required: true },  // Format: HH:MM
  duration: { type: Number, required: true }, // duration in minutes
  endTime: { type: String, required: true },   // Format: HH:MM
  status: { type: String, enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'No-show'], default: 'Pending' },
  paymentStatus: { type: String, enum: ['Pending', 'Verified', 'Rejected'], default: 'Pending' },
  paymentScreenshot: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
