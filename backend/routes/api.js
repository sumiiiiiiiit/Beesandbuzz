const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const Service = require('../models/Service');
const Barber = require('../models/Barber');
const Booking = require('../models/Booking');
const Admin = require('../models/Admin');

// ─── Time Utilities ────────────────────────────────────────────────────────────

/**
 * Convert a "HH:MM" string to total minutes from midnight.
 * Used to perform arithmetic comparisons between time slots.
 */
function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert total minutes from midnight back to a "HH:MM" string.
 * Used to store endTime on a booking document.
 */
function minutesToTime(mins) {
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// ─── Services ──────────────────────────────────────────────────────────────────

// GET /api/services — Return all available services
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find({});
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving services', error: error.message });
  }
});

// ─── Barbers ───────────────────────────────────────────────────────────────────

// GET /api/barbers — Return all barbers with their current availability status
router.get('/barbers', async (req, res) => {
  try {
    const barbers = await Barber.find({});
    res.json(barbers);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving barbers', error: error.message });
  }
});

// PUT /api/barbers/:id — Update a barber's specialty or availability status (Admin only)
router.put('/barbers/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { specialty, status } = req.body;

    const barber = await Barber.findById(id);
    if (!barber) {
      return res.status(404).json({ message: 'Barber not found.' });
    }

    if (specialty) barber.specialty = specialty;
    if (status) barber.status = status;

    const saved = await barber.save();
    res.json({ message: 'Barber updated successfully.', barber: saved });
  } catch (error) {
    res.status(500).json({ message: 'Error updating barber.', error: error.message });
  }
});

// ─── Bookings ──────────────────────────────────────────────────────────────────

// POST /api/bookings — Create a new appointment booking
router.post('/bookings', async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      serviceId,
      serviceIds,
      barberId,
      date,
      time,
      paymentScreenshot
    } = req.body;

    // Support both single serviceId (legacy) and array serviceIds
    const finalServiceIds = serviceIds || (serviceId ? [serviceId] : []);

    if (!customerName || !customerEmail || !customerPhone || finalServiceIds.length === 0 || !barberId || !date || !time) {
      return res.status(400).json({ message: 'All booking fields are required.' });
    }

    // 1. Fetch barber and check availability
    const barber = await Barber.findById(barberId);
    if (!barber) {
      return res.status(404).json({ message: 'Barber not found.' });
    }
    if (barber.status !== 'Present') {
      return res.status(400).json({ message: `${barber.name} is not available for bookings today.` });
    }

    // 2. Fetch selected services and sum up total duration in minutes
    const dbServices = await Service.find({ _id: { $in: finalServiceIds } });
    if (dbServices.length === 0) {
      return res.status(400).json({ message: 'No valid services selected.' });
    }
    const duration = dbServices.reduce((sum, s) => sum + s.duration, 0);

    // 3. Compute start/end times and validate against business hours
    //    Business hours: 9:00 AM (540 mins) to 7:00 PM (1140 mins)
    const startMins = timeToMinutes(time);
    const endMins = startMins + duration;
    const endTime = minutesToTime(endMins);

    if (startMins < 540 || endMins > 1140) {
      return res.status(400).json({ message: 'Appointments must start at or after 9:00 AM and end by 7:00 PM.' });
    }

    // 4. Overlap check against existing non-cancelled bookings for this barber on this date.
    //    Two intervals [S1, E1) and [S2, E2) overlap when: S1 < E2 && S2 < E1
    const existing = await Booking.find({
      barber: barberId,
      date,
      status: { $nin: ['Cancelled'] }
    });

    for (const eb of existing) {
      const bStart = timeToMinutes(eb.time);
      const bEnd = bStart + eb.duration;
      if (startMins < bEnd && bStart < endMins) {
        return res.status(400).json({
          message: `Time slot overlaps with an existing booking for ${barber.name} (${eb.time} – ${eb.endTime}).`
        });
      }
    }

    // 5. Save payment screenshot from base64 data URI to /uploads/
    let screenshotPath = '';
    if (paymentScreenshot) {
      const matches = paymentScreenshot.match(/^data:image\/([A-Za-z-+/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const ext = matches[1];
        const base64Data = matches[2];
        const filename = `payment_${Date.now()}.${ext === 'jpeg' ? 'jpg' : ext}`;
        const uploadsDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        fs.writeFileSync(path.join(uploadsDir, filename), Buffer.from(base64Data, 'base64'));
        screenshotPath = `/uploads/${filename}`;
      }
    }

    // 6. Persist booking to database
    const booking = new Booking({
      customerName,
      customerEmail,
      customerPhone,
      service: finalServiceIds[0],
      services: finalServiceIds,
      barber: barberId,
      date,
      time,
      duration,
      endTime,
      paymentScreenshot: screenshotPath || undefined
    });

    const savedBooking = await booking.save();
    const populated = await savedBooking.populate(['service', 'services', 'barber']);
    res.status(201).json({ message: 'Booking created successfully.', booking: populated });
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking.', error: error.message });
  }
});

// GET /api/bookings/public — Return bookings for a specific barber+date (public, for slot availability checks)
router.get('/bookings/public', async (req, res) => {
  try {
    const { barberId, date } = req.query;
    if (!barberId || !date) {
      return res.status(400).json({ message: 'barberId and date query params are required.' });
    }
    const bookings = await Booking.find({
      barber: barberId,
      date,
      status: { $nin: ['Cancelled'] }
    }).select('time endTime duration status');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving bookings', error: error.message });
  }
});

// GET /api/bookings — Return all bookings with optional filters (Admin only)
router.get('/bookings', auth, async (req, res) => {
  try {
    const { barberId, date, status } = req.query;
    const filter = {};
    if (barberId) filter.barber = barberId;
    if (date) filter.date = date;
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate(['service', 'services', 'barber'])
      .sort({ date: 1, time: 1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving bookings', error: error.message });
  }
});

// PUT /api/bookings/:id — Update a booking's status, payment status, or reschedule details (Admin only)
router.put('/bookings/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      customerName,
      customerEmail,
      customerPhone,
      barberId,
      serviceIds,
      date,
      time,
      status,
      paymentStatus
    } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    // Apply simple non-schedule field updates
    if (customerName) booking.customerName = customerName;
    if (customerEmail) booking.customerEmail = customerEmail;
    if (customerPhone) booking.customerPhone = customerPhone;
    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    // If any scheduling fields are provided, re-validate and update the full schedule
    const targetBarberId = barberId || booking.barber;
    const targetServiceIds = serviceIds || booking.services;
    const targetDate = date || booking.date;
    const targetTime = time || booking.time;

    if (barberId || serviceIds || date || time) {
      const barber = await Barber.findById(targetBarberId);
      if (!barber) return res.status(404).json({ message: 'Barber not found.' });
      if (barber.status !== 'Present' && status !== 'Cancelled') {
        return res.status(400).json({ message: `${barber.name} is not available for bookings.` });
      }

      const dbServices = await Service.find({ _id: { $in: targetServiceIds } });
      const duration = dbServices.reduce((sum, s) => sum + s.duration, 0);

      const startMins = timeToMinutes(targetTime);
      const endMins = startMins + duration;
      const endTime = minutesToTime(endMins);

      // Business hours validation
      if (startMins < 540 || endMins > 1140) {
        return res.status(400).json({ message: 'Appointments must start at or after 9:00 AM and end by 7:00 PM.' });
      }

      // Overlap check, excluding the booking being rescheduled via $ne
      const existing = await Booking.find({
        _id: { $ne: id },
        barber: targetBarberId,
        date: targetDate,
        status: { $nin: ['Cancelled'] }
      });

      for (const eb of existing) {
        const bStart = timeToMinutes(eb.time);
        const bEnd = bStart + eb.duration;
        if (startMins < bEnd && bStart < endMins) {
          return res.status(400).json({
            message: `Time slot overlaps with an existing booking for ${barber.name} (${eb.time} – ${eb.endTime}).`
          });
        }
      }

      booking.barber = targetBarberId;
      booking.services = targetServiceIds;
      booking.service = targetServiceIds[0];
      booking.date = targetDate;
      booking.time = targetTime;
      booking.duration = duration;
      booking.endTime = endTime;
    }

    const saved = await booking.save();
    const populated = await saved.populate(['service', 'services', 'barber']);
    res.json({ message: 'Booking updated successfully.', booking: populated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating booking.', error: error.message });
  }
});

// ─── Admin Auth ────────────────────────────────────────────────────────────────

// POST /api/admin/login — Validate admin credentials and return a session token
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body; // username represents the email inputted
    if (!username || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ email: username.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    // Securely compare bcrypt hashed password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const JWT_SECRET = process.env.JWT_SECRET || 'bees-buzz-jwt-super-secret-key-12345';
    // Generate JWT token valid for 2 hours
    const token = jwt.sign({ id: admin._id, email: admin.email }, JWT_SECRET, { expiresIn: '2h' });

    res.json({ success: true, token });
  } catch (error) {
    res.status(500).json({ message: 'Login server error.', error: error.message });
  }
});

module.exports = router;
