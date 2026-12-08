
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const statusColors = {
    booked: "blue",
    "checked-in": "teal",
    "in-consultation": "orange",
    completed: "green",
    cancelled: "grey"
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  };

  return (
    <div className="appointment-card">
      <h3>Appointment #{appointmentNo}</h3>

      <p><strong>Doctor:</strong> {doctorName}</p>
      <p><strong>Date:</strong> {formatDate(date)}</p>
      <p><strong>Time Slot:</strong> {timeSlot}</p>

      <p>
        <strong>Visit Type:</strong> {visitType}
        {visitType === "video" && (
          <span className="video-tag"> VIDEO </span>
        )}
      </p>

      <p>
        <strong>Status:</strong>{" "}
        <span
          className="status-badge"
          style={{
            backgroundColor: statusColors[status] || "grey"
          }}
        >
          {status}
        </span>
      </p>

      <p><strong>Fee:</strong> ₹{fee}</p>

      {status === "booked" && (
        <button onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default AppointmentCard;
