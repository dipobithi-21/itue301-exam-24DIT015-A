
const Doctor = require("../models/Doctor");
const cache = require("../utils/cache");

const DOCTORS_CACHE_KEY = "doctors:all";

// GET: Get all doctors using cache
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");

      return res.status(200).json(cachedDoctors);
    }

    const doctors = await Doctor.find().select("-__v");

    const response = {
      success: true,
      count: doctors.length,
      doctors
    };

    cache.set(DOCTORS_CACHE_KEY, response);

    res.set("X-Cache", "MISS");

    return res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

// PATCH: Toggle doctor availability
const toggleAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    doctor.isAvailable = !doctor.isAvailable;

    await doctor.save();

    // Invalidate cached doctors after database update
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: "Doctor availability updated",
      doctor
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  toggleAvailability
};
