
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  if (!token) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav>
      <h2>MediSlot</h2>

      <div>
        {role === "doctor" ? (
          <Link to="/doctor">Doctor Panel</Link>
        ) : (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}

        <span>
          {user?.name}
        </span>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default NavBar;
