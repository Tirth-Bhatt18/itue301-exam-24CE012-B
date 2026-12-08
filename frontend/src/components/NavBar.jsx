import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/">MediSlot<span>.</span></Link>
      <nav className="nav-links" aria-label="Main navigation">
        {user && role === 'patient' && (
          <>
            <NavLink to="/book">Book a visit</NavLink>
            <NavLink to="/my-appointments">My appointments</NavLink>
          </>
        )}
        {user && role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
        {user ? (
          <button className="button button-quiet" onClick={handleLogout}>Log out</button>
        ) : (
          <NavLink to="/">Log in</NavLink>
        )}
      </nav>
    </header>
  );
}

export default NavBar;
