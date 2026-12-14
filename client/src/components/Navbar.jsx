import { Link, NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        Rezeptbuch
      </Link>
      <nav className="navbar-links">
        <NavLink to="/" end>
          Alle Rezepte
        </NavLink>
        <NavLink to="/recipes/new">Neues Rezept</NavLink>
        <NavLink to="/login">Anmelden</NavLink>
      </nav>
    </header>
  );
}

export default Navbar;