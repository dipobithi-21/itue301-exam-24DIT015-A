
const mongoose = require("mongoose");

const allowedTimeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, "Appointment number is required"],
      unique: true,
      trim: true
    },

    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Patient ID is required"]
    },

    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor ID is required"]
    },

    date: {
      type: Date,
      required: [true, "Appointment date is required"]
    },

    timeSlot: {
      type: String,
      required: [true, "Time slot is required"],
      enum: {
        values: allowedTimeSlots,
        message: "Invalid appointment time slot"
      }
    },

    visitType: {
      type: String,
      enum: ["in-person", "video"],
      default: "in-person"
    },

    fee: {
      type: Number,
      required: [true, "Appointment fee is required"],
      min: [0, "Fee cannot be negative"]
    },

    status: {
      type: String,
      enum: [
        "booked",
        "checked-in",
        "in-consultation",
        "completed",
        "cancelled"
      ],
      default: "booked"
    },

    isActiveBooking: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate active bookings for the same doctor, date and slot.
// Cancelled appointments can release their slots.
appointmentSchema.index(
  {
    doctorId: 1,
    date: 1,
    timeSlot: 1
  },
  {
    unique: true,
    partialFilterExpression: {
      isActiveBooking: true
    }
  }
);

// Retrieve a patient's appointments efficiently
appointmentSchema.index({
  patientId: 1,
  date: -1
});

module.exports = mongoose.model("Appointment", appointmentSchema);
