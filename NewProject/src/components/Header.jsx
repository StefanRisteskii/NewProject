import { NavLink, useLocation } from "react-router-dom";

export default function Header({ actionRef }) {
  const { pathname } = useLocation();
  return (
    <header className="app-header">
      <div className="header-inner">
        <NavLink className="brand" to="/groups">
          <img src="/favicon.svg" alt="" width="28" height="28" /> SplitIt
        </NavLink>
        <nav className="app-nav" aria-label="Main navigation">
          <NavLink to="/groups" className={({ isActive }) => isActive || pathname === "/group-details" ? "active" : ""}>My Groups</NavLink>
          <NavLink to="/friends">Friends</NavLink>
          <NavLink to="/settlements">Settle Up</NavLink>
        </nav>
        <div className="header-action" ref={actionRef} />
      </div>
    </header>
  );
}
