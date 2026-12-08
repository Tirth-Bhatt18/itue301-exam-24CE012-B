const mongoose = require('mongoose');

const allowedSlots = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30'
];

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId must be a valid ID' });
  }

  const appointmentDate = new Date(date);
  const isCalendarDate = typeof date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && !Number.isNaN(appointmentDate.getTime())
    && appointmentDate.toISOString().slice(0, 10) === date;

  if (!isCalendarDate) {
    return res.status(400).json({ success: false, message: 'date must be a valid date' });
  }

  const requestedDay = Date.UTC(
    appointmentDate.getUTCFullYear(),
    appointmentDate.getUTCMonth(),
    appointmentDate.getUTCDate()
  );
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());

  if (requestedDay < todayUtc) {
    return res.status(400).json({ success: false, message: 'date cannot be in the past' });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'timeSlot is not an allowed appointment slot' });
  }

  if (!['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video' });
  }

  next();
}

module.exports = validateAppointment;
