const mongoose = require('mongoose');
const cache = require('../cache/cache');
const Doctor = require('../models/Doctor');

async function getDoctors(req, res, next) {
  try {
    const cachedDoctors = cache.get('doctors:all');

    if (cachedDoctors) {
      console.log('CACHE HIT');
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cachedDoctors });
    }

    console.log('CACHE MISS');
    const doctors = await Doctor.find().sort({ name: 1 });
    cache.set('doctors:all', doctors);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    return next(error);
  }
}

async function toggleDoctorAvailability(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Doctor ID is invalid' });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del('doctors:all');

    return res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDoctors, toggleDoctorAvailability };
