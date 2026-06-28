const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/api');
const Service = require('./models/Service');
const Barber = require('./models/Barber');
const Admin = require('./models/Admin');
const Booking = require('./models/Booking');
const bcrypt = require('bcryptjs');
require('dotenv').config();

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



// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

connectDB();

// Seed initial database content if empty
const seedDatabase = async () => {
  try {
    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      await Service.create([
        {
          name: 'Haircut',
          price: 45,
          duration: 45,
          description: 'Precision tailoring involving scissor work and clippers to achieve your desired aesthetic. Includes hot towel finish.'
        },
        {
          name: 'Hair Perm',
          price: 85,
          duration: 90,
          description: 'Chemical texture service to add volume and movement. Customized to fit your face shape and lifestyle.'
        },
        {
          name: 'Hair Color',
          price: 75,
          duration: 60,
          description: 'Professional color consultation and application. From grey blending to bold, high-contrast creative tones.'
        },
        {
          name: 'Beard Trim',
          price: 30,
          duration: 30,
          description: 'Sculpting and shaping of facial hair with razor sharp line-ups and beard conditioning oil treatment.'
        }
      ]);
      console.log('Services seeded successfully.');
    }

    const barberCount = await Barber.countDocuments();
    if (barberCount !== 4) {
      await Barber.deleteMany({});
      await Barber.create([
        {
          name: 'Marcus',
          specialty: 'EXECUTIVE FADES',
          imageUrl: '/images/barber_marcus.jpg'
        },
        {
          name: 'Julian',
          specialty: 'TRADITIONAL SHAVES',
          imageUrl: '/images/barber_julian.jpg'
        },
        {
          name: 'Adrian',
          specialty: 'HAIR DUCTOR',
          imageUrl: '/images/barber_adrian.jpg'
        },
        {
          name: 'Silas',
          specialty: 'MODERN TEXTURES',
          imageUrl: '/images/barber_silas.jpg'
        }
      ]);
      console.log('Barbers seeded successfully with 4 entries.');
    }

    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await Admin.create({
        email: 'admin@beesbuzz.com',
        password: hashedPassword
      });
      console.log('Default admin seeded successfully (admin@beesbuzz.com / admin123).');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
seedDatabase();

app.use('/api', apiRoutes);
app.use('/uploads', express.static(uploadsDir));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
