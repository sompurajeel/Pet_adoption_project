import { useEffect } from "react";
import { useAuth } from "../auth.jsx";
import { Link, NavLink, go } from "../router.jsx";
import NotificationBell from "../components/NotificationBell.jsx";

const ITEMS = [
  ["/admin", "Dashboard", true],
  ["/admin/requests", "Adoption requests"],
  ["/admin/pets", "Pets"],
  ["/admin/shelters", "Shelters"],
  ["/admin/help-requests", "Pet help requests"],
  ["/admin/users", "Users"],
];

export default function AdminLayout({ children }) {
  const { user, isAdmin, logout } = useAuth();

  useEffect(() => {
    if (!user) go("/login");
  }, [user]);

  if (!user) return null;
  if (!isAdmin) {
    return (
      <section className="auth">
        <h1>Admins only</h1>
        <p className="muted">Your account doesn't have access to the admin panel.</p>
        <Link to="/" className="btn primary">Back to the site</Link>
      </section>
    );
  }

  return (
    <div className="admin">
      <aside className="admin-side">
        <Link to="/admin" className="admin-brand">🐾 Admin panel</Link>
        <nav>
          {ITEMS.map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end}>{label}</NavLink>
          ))}
        </nav>
        <div className="admin-side-foot">
          <Link to="/">View public site</Link>
          <button onClick={logout}>Log out</button>
          <span className="muted-on-dark">{user.email}</span>
        </div>
      </aside>
      <main className="admin-main"><div className="admin-notifications"><NotificationBell user={user} /></div>{children}</main>
    </div>
  );
}
