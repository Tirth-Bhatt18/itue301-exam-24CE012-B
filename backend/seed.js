require('./config/loadEnv');

const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const mongoose = require('mongoose');

const seedDoctors = [
  { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Ravi Shah', specialization: 'Dermatology', consultationFee: 350, isAvailable: true },
  { name: 'Dr. Neel Patel', specialization: 'Neurology', consultationFee: 700, isAvailable: false }
];

async function seed() {
  try {
    await connectDB();

    for (const doctor of seedDoctors) {
      await Doctor.findOneAndUpdate(
        { name: doctor.name },
        doctor,
        { upsert: true, new: true, runValidators: true }
      );
    }

    const doctorPassword = 'Doctor123!';
    const patientPassword = 'Patient123!';
    const [doctorHash, patientHash] = await Promise.all([
      bcrypt.hash(doctorPassword, 10),
      bcrypt.hash(patientPassword, 10)
    ]);

    await User.findOneAndUpdate(
      { email: 'doctor@medislot.test' },
      { name: 'MediSlot Doctor', email: 'doctor@medislot.test', password: doctorHash, role: 'doctor' },
      { upsert: true, new: true, runValidators: true }
    );
    await User.findOneAndUpdate(
      { email: 'patient@medislot.test' },
      { name: 'MediSlot Patient', email: 'patient@medislot.test', password: patientHash, role: 'patient' },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seed complete. Test accounts:');
    console.log('Doctor: doctor@medislot.test / Doctor123!');
    console.log('Patient: patient@medislot.test / Patient123!');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
});
