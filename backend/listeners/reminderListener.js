const appointmentEvents = require('../events/appointmentEvents');

const registerReminderListener = () => {
  appointmentEvents.on('appointment-booked', (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};
      const startTime = new Date().toISOString();
      console.log(
        `[REMINDER] start | ${startTime} | Sending SMS reminder for ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[REMINDER] done | ${doneTime} | SMS reminder sent for ${appointmentNo}`
          );
        } catch (innerErr) {
          console.error('[REMINDER] error in timeout:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[REMINDER] error:', err.message);
    }
  });
};

module.exports = registerReminderListener;
