
const express = require("express");
const router = express.Router();

const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} = require("../controllers/appointmentController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

// GET: Get logged-in patient's appointments
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  getMyAppointments
);

// POST: Book a new appointment
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  bookAppointment
);

// PATCH: Cancel own appointment
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  cancelAppointment
);

// PATCH: Update appointment status (Doctor only)
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  updateAppointmentStatus
);

module.exports = router;
