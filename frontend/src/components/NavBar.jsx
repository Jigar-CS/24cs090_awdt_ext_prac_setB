import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="navbar-brand">
        MediSlot
      </Link>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className="navbar-link">
            Login
          </Link>
        ) : (
          <>
            {role === 'patient' && (
              <>
                <Link to="/book" className="navbar-link">
                  Book Appointment
                </Link>
                <Link to="/my-appointments" className="navbar-link">
                  My Appointments
                </Link>
              </>
            )}

            {role === 'doctor' && (
              <Link to="/doctor" className="navbar-link">
                Doctor Panel
              </Link>
            )}

            <span className="navbar-user">
              {user?.name} ({role})
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-secondary btn-sm"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
