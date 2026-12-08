const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');

const statusOrder = ['booked', 'checked-in', 'in-consultation', 'completed'];

function appointmentDate(dateValue) {
  const parsedDate = new Date(dateValue);
  return new Date(Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate()
  ));
}

function makeAppointmentNo() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
}

async function findDoctorIdForUser(userId) {
  const user = await User.findById(userId).select('doctorId name');
  if (!user) {
    return null;
  }

  if (user.doctorId) {
    return user.doctorId;
  }

  const doctor = await Doctor.findOne({ name: user.name }).select('_id');
  return doctor?._id || null;
}

async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable' });
    }

    const normalizedDate = appointmentDate(date);
    const clash = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' }
    });

    if (clash) {
      return res.status(409).json({ success: false, message: 'This appointment slot is already booked' });
    }

    const fee = visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: makeAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee
    });

    const response = res.status(201).json({ success: true, data: appointment });
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot
    });
    return response;
  } catch (error) {
    return next(error);
  }
}

async function getDoctorAppointments(req, res, next) {
  try {
    const doctorId = await findDoctorIdForUser(req.user.id);
    if (!doctorId) {
      return res.status(404).json({ success: false, message: 'No doctor profile is linked to this account' });
    }

    const appointments = await Appointment.find({ doctorId })
      .sort({ date: 1, timeSlot: 1 })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization');

    return res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    return next(error);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    return next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Appointment ID is invalid' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointments' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    return res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    return next(error);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Appointment ID is invalid' });
    }

    const doctorId = await findDoctorIdForUser(req.user.id);
    if (!doctorId) {
      return res.status(404).json({ success: false, message: 'No doctor profile is linked to this account' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.doctorId.toString() !== doctorId.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update your own appointments' });
    }

    const currentIndex = statusOrder.indexOf(appointment.status);
    if (currentIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'Cancelled appointments cannot move through the visit statuses'
      });
    }

    const nextStatus = statusOrder[currentIndex + 1];
    if (!nextStatus || req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Status must move forward from ${appointment.status} to ${nextStatus || 'no further status'}`
      });
    }

    appointment.status = nextStatus;
    await appointment.save();
    return res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  bookAppointment,
  cancelAppointment,
  getDoctorAppointments,
  getMyAppointments,
  updateAppointmentStatus
};
