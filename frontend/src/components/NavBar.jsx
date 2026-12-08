import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/book' : '/'} className="brand">
          <span className="brand-mark">+</span>
          <span className="brand-text">MediSlot</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!token ? (
            <Link to="/" className={isActive('/')}>
              Login
            </Link>
          ) : (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Appointment
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" className={isActive('/doctor')}>
                  Doctor Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-pill">
              {user?.name || user?.email || 'User'}
              {role ? ` (${role})` : ''}
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
