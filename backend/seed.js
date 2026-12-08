require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    email: 'doctor@medislot.com',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Mehta',
    email: 'rajesh.mehta@medislot.com',
    specialization: 'Cardiologist',
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    email: 'priya.nair@medislot.com',
    specialization: 'Dermatologist',
    consultationFee: 750,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Patel',
    email: 'vikram.patel@medislot.com',
    specialization: 'Pediatrician',
    consultationFee: 600,
    isAvailable: false,
  },
];

const USERS = [
  {
    name: 'Aarav Patient',
    email: 'patient@medislot.com',
    password: 'password123',
    phone: '9876543210',
    role: 'patient',
  },
  {
    name: 'Dr. Ananya Sharma',
    email: 'doctor@medislot.com',
    password: 'password123',
    phone: '9876543211',
    role: 'doctor',
  },
  {
    name: 'Clinic Admin',
    email: 'admin@medislot.com',
    password: 'password123',
    phone: '9876543212',
    role: 'admin',
  },
];

async function runSeed() {
  try {
    await connectDB();

    for (const docData of DOCTORS) {
      await Doctor.findOneAndUpdate(
        { name: docData.name },
        docData,
        { upsert: true, new: true, runValidators: true }
      );
    }

    for (const userData of USERS) {
      const existing = await User.findOne({ email: userData.email });
      if (!existing) {
        await User.create(userData);
      }
    }

    const count = await Doctor.countDocuments();
    const unavailableCount = await Doctor.countDocuments({ isAvailable: false });
    console.log(`Seed complete: ${count} doctors (${unavailableCount} unavailable).`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
