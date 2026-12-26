import { NavLink, useLocation } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const { pathname } = useLocation();
  return (
    <header className="app-header">
      <div className="header-inner">
        <NavLink className="brand" to="/groups">
          <span className="brand-mark" aria-hidden="true"/> SplitIt
        </NavLink>
        <nav className="app-nav" aria-label="Main navigation">
          <NavLink to="/groups" className={({ isActive }) => isActive || pathname === "/group-details" ? "active" : ""}>My Groups</NavLink>
          <NavLink to="/friends">Friends</NavLink>
          <NavLink to="/settlements">Settle Up</NavLink>
        </nav>
        <ThemeToggle/>
      </div>
    </header>
  );
}
