import { useState } from "react";
import { useAuth } from "../auth.jsx";
import { Link, NavLink } from "../router.jsx";
import NotificationBell from "./NotificationBell.jsx";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">🐾</span> Pet Adoption
        </Link>
        <button className="nav-toggle icon-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          ☰
        </button>
        <nav className={`nav-links ${open ? "open" : ""}`} onClick={close}>
          <NavLink to="/pets">Find a pet</NavLink>
          <NavLink to="/shelters">Shelters</NavLink>
          <NavLink to="/help-pets">Help a Pet</NavLink>
          <NavLink to="/about">About</NavLink>
          {user && <NavLink to="/my-requests">My requests</NavLink>}
          {isAdmin && <NavLink to="/admin">Admin panel</NavLink>}
          <span className="nav-spacer" />
          {user ? (
            <>
              <NotificationBell user={user} />
              <span className="nav-user">{user.name}</span>
              <button className="btn ghost small" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="btn primary small">
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
