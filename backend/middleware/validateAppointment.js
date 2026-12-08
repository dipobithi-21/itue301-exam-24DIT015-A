
const mongoose = require("mongoose");

const validateAppointment = (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    // Validate doctor ID
    if (!mongoose.isValidObjectId(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID."
      });
    }

    // Validate date format (YYYY-MM-DD)
    if (
      !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date. Use YYYY-MM-DD format."
      });
    }

    // Check whether the date actually exists
    const [year, month, day] = date.split("-").map(Number);

    const parsedDate = new Date(Date.UTC(year, month - 1, day));

    if (
      parsedDate.getUTCFullYear() !== year ||
      parsedDate.getUTCMonth() !== month - 1 ||
      parsedDate.getUTCDate() !== day
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date."
      });
    }

    // Compare calendar dates, not timestamps
    const now = new Date();

    const today =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    if (date < today) {
      return res.status(400).json({
        success: false,
        message: "Appointment date cannot be in the past."
      });
    }

    // Validate allowed time slots
    const allowedSlots = [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
      "12:30"
    ];

    if (!allowedSlots.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment time slot."
      });
    }

    // Validate visit type
    if (!["in-person", "video"].includes(visitType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit type."
      });
    }

    next();

  } catch (error) {
    next(error);
  }
};

module.exports = validateAppointment;
