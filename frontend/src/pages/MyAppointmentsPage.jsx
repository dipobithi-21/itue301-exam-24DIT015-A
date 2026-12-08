
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/v1/appointments/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load appointments");
        }

        setAppointments(data.appointments || data.data || []);
      } catch (err) {
        setError(
          "Unable to load your appointments. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token]);

  const handleCancel = async (appointmentNo) => {
    try {
      const appointment = appointments.find(
        (a) => a.appointmentNo === appointmentNo
      );

      if (!appointment) return;

      const response = await fetch(
        `${API}/api/v1/appointments/${appointment._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      const updatedAppointment = data.appointment || data.data;

      setAppointments((prev) =>
        prev.map((a) =>
          a._id === appointment._id
            ? updatedAppointment
            : a
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (status === "All" || a.status === status) &&
      (type === "All" || a.visitType === type)
  );

  if (loading) return <h2>Loading appointments...</h2>;

  if (error) return <p>{error}</p>;

  return (
    <div className="page-container">
      <h1>My Appointments</h1>

      <label>Filter by Status</label>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value="All">All</option>
        <option value="booked">Booked</option>
        <option value="checked-in">Checked-in</option>
        <option value="in-consultation">In-consultation</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <label>Filter by Visit Type</label>
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
      >
        <option value="All">All</option>
        <option value="in-person">In-person</option>
        <option value="video">Video</option>
      </select>

      {filteredAppointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <div>
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={
                appointment.doctorId?.name || "Doctor"
              }
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
