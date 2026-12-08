
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

// POST: Book a new appointment
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Doctor does not exist or is not available."
      });
    }

    const appointmentDate = new Date(`${date}T00:00:00.000Z`);

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      isActiveBooking: true
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This doctor already has an appointment for this date and time slot."
      });
    }

    let fee = doctor.consultationFee;

    if (visitType === "video") {
      fee = Math.round(doctor.consultationFee * 0.8);
    }

    const appointmentNo =
      "MS" + Date.now() + Math.floor(1000 + Math.random() * 9000);

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: "booked",
      isActiveBooking: true
    });

    await appointment.populate(
      "doctorId",
      "name specialization consultationFee"
    );

    // Emit event for asynchronous reminder processing
    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: appointment.doctorId.name,
      date: appointment.date.toISOString().split("T")[0],
      timeSlot: appointment.timeSlot
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked."
      });
    }

    next(error);
  }
};


// GET: Get appointments of logged-in patient
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id
    })
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    next(error);
  }
};


// PATCH: Cancel an appointment
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this appointment."
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled."
      });
    }

    appointment.status = "cancelled";
    appointment.isActiveBooking = false;

    await appointment.save();

    await appointment.populate(
      "doctorId",
      "name specialization"
    );

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment
    });

  } catch (error) {
    next(error);
  }
};


// PATCH: Update appointment status (Doctor only)
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    const statusOrder = [
      "booked",
      "checked-in",
      "in-consultation",
      "completed"
    ];

    const currentIndex = statusOrder.indexOf(appointment.status);
    const nextIndex = currentIndex + 1;

    if (
      nextIndex >= statusOrder.length ||
      status !== statusOrder[nextIndex]
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status transition. Appointment status must move forward one step at a time."
      });
    }

    appointment.status = status;

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      appointment
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
};
