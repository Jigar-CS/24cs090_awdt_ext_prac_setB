require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Deshmukh',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
  },
  {
    name: 'Dr. Sneha Kulkarni',
    specialization: 'General Medicine',
    consultationFee: 400,
    isAvailable: true,
  },
];

const seedDatabase = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not set in environment');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    const existingDoctors = await Doctor.countDocuments();
    if (existingDoctors === 0) {
      const inserted = await Doctor.insertMany(SEED_DOCTORS);
      console.log(`Seeded ${inserted.length} doctors`);
    } else {
      console.log(`Doctors collection already has ${existingDoctors} records; skipping doctor insert`);
    }

    // Seed a default doctor user account for testing the Doctor Panel if not present
    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded default doctor user (doctor@medislot.com / Doctor@123)');
    }

    await mongoose.disconnect();
    console.log('Seeding complete');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedDatabase();
