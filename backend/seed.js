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

const seedDoctorAccounts = [
  { name: 'Dr. Asha Mehta', email: 'asha@medislot.test', password: 'AshaDoctor123!' },
  { name: 'Dr. Ravi Shah', email: 'ravi@medislot.test', password: 'RaviDoctor123!' },
  { name: 'Dr. Neel Patel', email: 'neel@medislot.test', password: 'NeelDoctor123!' },
  { name: 'MediSlot Doctor', doctorName: 'Dr. Asha Mehta', email: 'doctor@medislot.test', password: 'Doctor123!' }
];

async function seed() {
  try {
    await connectDB();

    const doctorIdsByName = new Map();
    for (const doctor of seedDoctors) {
      const savedDoctor = await Doctor.findOneAndUpdate(
        { name: doctor.name },
        doctor,
        { upsert: true, new: true, runValidators: true }
      );
      doctorIdsByName.set(doctor.name, savedDoctor._id);
    }

    const patientPassword = 'Patient123!';
    for (const account of seedDoctorAccounts) {
      const password = await bcrypt.hash(account.password, 10);
      const doctorId = doctorIdsByName.get(account.doctorName || account.name);
      await User.findOneAndUpdate(
        { email: account.email },
        { name: account.name, email: account.email, password, role: 'doctor', doctorId },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const patientHash = await bcrypt.hash(patientPassword, 10);
    await User.findOneAndUpdate(
      { email: 'patient@medislot.test' },
      { name: 'MediSlot Patient', email: 'patient@medislot.test', password: patientHash, role: 'patient' },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seed complete. Test accounts:');
    for (const account of seedDoctorAccounts) {
      console.log(`Doctor: ${account.email} / ${account.password}`);
    }
    console.log('Patient: patient@medislot.test / Patient123!');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
});
