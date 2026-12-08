
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(getToday());
  const [timeSlot, setTimeSlot] = useState("10:00");
  const [visitType, setVisitType] = useState("in-person");

  const [loading, setLoading] = useState(false);
  const [fetchingDoctors, setFetchingDoctors] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load doctors.");
        }

        const availableDoctors = (data.doctors || []).filter(
          (doctor) => doctor.isAvailable
        );

        setDoctors(availableDoctors);

        if (availableDoctors.length > 0) {
          setDoctorId(availableDoctors[0]._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setFetchingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === doctorId
  );

  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleBooking = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!doctorId || !date || !timeSlot || !visitType) {
      setError("Please fill in all appointment details.");
      return;
    }

    if (date < getToday()) {
      setError("Appointment date cannot be in the past.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in before booking an appointment.");
      return;
    }

    try {
      setLoading(true);

      const bookingData = {
        doctorId,
        date: date,
        timeSlot,
        visitType
      };

      const response = await fetch(
        `${API_URL}/api/v1/appointments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(bookingData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to book appointment.");
      }

      const appointmentNo =
        data.appointment?.appointmentNo ||
        data.data?.appointment?.appointmentNo ||
        data.appointmentNo;

      setSuccess(
        appointmentNo
          ? `Appointment booked successfully! Appointment No: ${appointmentNo}`
          : "Appointment booked successfully!"
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Book Appointment</h1>

        <form onSubmit={handleBooking}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select Doctor</label>

            <select
              style={styles.input}
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={fetchingDoctors || doctors.length === 0}
              required
            >
              {fetchingDoctors && (
                <option value="">Loading doctors...</option>
              )}

              {!fetchingDoctors && doctors.length === 0 && (
                <option value="">No doctors available</option>
              )}

              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} - {doctor.specialization} - ₹
                  {doctor.consultationFee}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Select Date</label>

            <input
              type="date"
              style={styles.input}
              value={date}
              min={getToday()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Select Time Slot</label>

            <select
              style={styles.input}
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Visit Type</label>

            <select
              style={styles.input}
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              required
            >
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </div>

          <h3 style={styles.fee}>
            Payable fee: ₹{payableFee}
          </h3>

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: loading || fetchingDoctors || !doctorId ? 0.6 : 1
            }}
            disabled={loading || fetchingDoctors || !doctorId}
          >
            {loading ? "Booking..." : "Book Appointment"}
          </button>

          {error && (
            <p style={styles.error}>{error}</p>
          )}

          {success && (
            <p style={styles.success}>{success}</p>
          )}
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f5f7",
    padding: "30px 15px",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start"
  },
  card: {
    width: "100%",
    maxWidth: "650px",
    background: "#ffffff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.08)"
  },
  heading: {
    fontSize: "30px",
    marginBottom: "22px",
    color: "#252b36"
  },
  formGroup: {
    marginBottom: "16px"
  },
  label: {
    display: "block",
    marginBottom: "10px",
    fontSize: "16px",
    color: "#333"
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "15px",
    boxSizing: "border-box",
    background: "#fff"
  },
  fee: {
    marginTop: "28px",
    marginBottom: "30px",
    color: "#252b36"
  },
  button: {
    width: "100%",
    padding: "13px",
    background: "#2864e8",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "15px",
    cursor: "pointer"
  },
  error: {
    color: "#dc2626",
    marginTop: "15px"
  },
  success: {
    color: "#15803d",
    marginTop: "15px",
    fontWeight: "600"
  }
};

export default BookAppointmentPage;
