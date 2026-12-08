const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    const appointmentDetails = `${appointmentNo} for ${doctorName} on ${new Date(date).toISOString().slice(0, 10)} at ${timeSlot}`;
    console.log(`[REMINDER] start ${new Date().toISOString()} ${appointmentDetails}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${new Date().toISOString()} ${appointmentDetails}`);
  } catch (error) {
    appointmentEvents.emit('error', error);
  }
});

appointmentEvents.on('error', (error) => {
  console.error(`[REMINDER] error ${error.message}`);
});
