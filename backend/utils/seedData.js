const User = require('../models/User');
const Doctor = require('../models/Doctor');

const SEED_DOCTORS = [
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

async function seedInitialData() {
  const doctorCount = await Doctor.countDocuments();
  if (doctorCount === 0) {
    await Doctor.insertMany(SEED_DOCTORS);
    console.log('Seeded initial doctors into MongoDB (including 1 unavailable doctor)');
  }

  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create([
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
    ]);
    console.log('Seeded initial users into MongoDB');
  }
}

module.exports = seedInitialData;
