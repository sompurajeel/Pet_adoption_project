import AdminLayout from "./admin/AdminLayout.jsx";
import AdminPets from "./admin/AdminPets.jsx";
import AdminRequests from "./admin/AdminRequests.jsx";
import AdminShelters from "./admin/AdminShelters.jsx";
import AdminHelpRequests from "./admin/AdminHelpRequests.jsx";
import AdminUsers from "./admin/AdminUsers.jsx";
import Dashboard from "./admin/Dashboard.jsx";
import Navbar from "./components/Navbar.jsx";
import About from "./pages/About.jsx";
import { Login, Register } from "./pages/Auth.jsx";
import Home from "./pages/Home.jsx";
import HelpPets from "./pages/HelpPets.jsx";
import MyRequests from "./pages/MyRequests.jsx";
import Pets from "./pages/Pets.jsx";
import Shelters from "./pages/Shelters.jsx";
import { Link, useRoute } from "./router.jsx";

const ADMIN = {
  "/admin": Dashboard,
  "/admin/requests": AdminRequests,
  "/admin/pets": AdminPets,
  "/admin/shelters": AdminShelters,
  "/admin/help-requests": AdminHelpRequests,
  "/admin/users": AdminUsers,
};

const PUBLIC = {
  "/": Home,
  "/pets": Pets,
  "/shelters": Shelters,
  "/help-pets": HelpPets,
  "/about": About,
  "/my-requests": MyRequests,
  "/login": Login,
  "/register": Register,
};

export default function App() {
  const path = useRoute().replace(/\/$/, "") || "/";

  if (path.startsWith("/admin")) {
    const Page = ADMIN[path];
    return <AdminLayout>{Page ? <Page /> : <NotFound />}</AdminLayout>;
  }

  const Page = PUBLIC[path] || NotFound;
  return (
    <>
      <Navbar />
      <main>
        <Page />
      </main>
      <footer className="footer">
        <span>© 2026 Pet Adoption Platform</span>
        <span>petadoption@gmail.com</span>
      </footer>
    </>
  );
}

function NotFound() {
  return (
    <section className="auth">
      <h1>Page not found</h1>
      <p className="muted">That address doesn't lead anywhere.</p>
      <Link to="/" className="btn primary">Go to the home page</Link>
    </section>
  );
}
