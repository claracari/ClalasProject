import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Navbar() {
    const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }
    
  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        Rezeptbuch
      </Link>
      <nav className="navbar-links">
        {user ? (
          <>
            <NavLink to="/" end>
              Alle Rezepte
            </NavLink>
            <NavLink to="/recipes/new">Neues Rezept</NavLink>
            <span className="navbar-user">{user}</span>
            <button type="button" className="btn btn-small" onClick={handleLogout}>
              Abmelden
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Anmelden</NavLink>
            <NavLink to="/register">Registrieren</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;