const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

function registerReminderListener() {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on('error', (err) => {
    console.error(`[${new Date().toISOString()}] [REMINDER] event error:`, err.message);
  });

  appointmentEvents.on('appointment-booked', async (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};
      console.log(
        `[${new Date().toISOString()}] [REMINDER] start - Appointment ${appointmentNo} with ${doctorName} on ${date} at ${timeSlot}`
      );

      // Simulate SMS reminder delivery with a non-blocking 2-second delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[${new Date().toISOString()}] [REMINDER] done - SMS reminder sent for ${appointmentNo}`
      );
    } catch (err) {
      console.error(
        `[${new Date().toISOString()}] [REMINDER] failed:`,
        err.message
      );
    }
  });
}

module.exports = registerReminderListener;
