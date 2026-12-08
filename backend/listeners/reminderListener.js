
const appointmentEvents = require("../events/appointmentEvents");

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

appointmentEvents.on("appointment-booked", async (data) => {
  const timestamp = () => new Date().toISOString();

  try {
    console.log(
      `[REMINDER] start | ${timestamp()} | Appointment: ${data.appointmentNo}`
    );

    await delay(2000);

    console.log(
      `[REMINDER] done | ${timestamp()} | SMS reminder simulated for ${data.doctorName}, ${data.date} at ${data.timeSlot}`
    );
  } catch (error) {
    console.error(
      `[REMINDER] error | ${timestamp()} |`,
      error.message
    );
  }
});

console.log("Appointment reminder listener registered.");
