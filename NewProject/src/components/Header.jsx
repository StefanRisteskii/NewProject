import { NavLink } from "react-router-dom";

function Header() {
  return (
    <header className="app-header">
      <NavLink className="brand" to="/groups">
        SplitIt
      </NavLink>
      <nav className="app-nav" aria-label="Главна навигација">
        <NavLink to="/friends">Пријатели</NavLink>
        <NavLink to="/groups">Групи</NavLink>
        <NavLink to="/group-details">Детали</NavLink>
        <NavLink to="/settlements">Намирувања</NavLink>
      </nav>
    </header>
  );
}

export default Header;
