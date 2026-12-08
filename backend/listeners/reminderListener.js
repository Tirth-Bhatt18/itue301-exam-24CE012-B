const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (details) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${new Date().toISOString()}`);
  } catch (error) {
    appointmentEvents.emit('error', error);
  }
});

appointmentEvents.on('error', (error) => {
  console.error(`[REMINDER] error ${error.message}`);
});
