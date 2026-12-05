import { api, fmtDate } from "../api.js";
import { Badge, ErrorNote, Loading, useLoad } from "../components/ui.jsx";
import { Link } from "../router.jsx";

const safe = async (p) => {
  try {
    return (await p).data;
  } catch {
    return null;
  }
};

export default function Dashboard() {
  const { data, loading, error, reload } = useLoad(async () => {
    const [pets, requests, shelters, users] = await Promise.all([
      safe(api.get("/api/pets")),
      safe(api.get("/api/adoption-requests")),
      safe(api.get("/shelters")),
      safe(api.get("/api/users")),
    ]);
    if (!pets && !requests && !shelters && !users) throw new Error("none");
    return { pets, requests, shelters, users };
  }, []);

  if (loading) return <Loading />;
  if (error || !data)
    return <ErrorNote message="Could not load the dashboard. Check that the API gateway and services are running." onRetry={reload} />;

  const { pets, requests, shelters, users } = data;
  const count = (list, fn) => (list ? list.filter(fn).length : "–");
  const pending = (requests || []).filter((r) => r.status === "PENDING");
  const petName = (id) => pets?.find((p) => p.id === id)?.name || `Pet #${id}`;

  const stats = [
    ["Pending requests", count(requests, (r) => r.status === "PENDING"), "/admin/requests", pending.length > 0],
    ["Pets available", count(pets, (p) => p.status === "AVAILABLE"), "/admin/pets"],
    ["Pets adopted", count(pets, (p) => p.status === "ADOPTED"), "/admin/pets"],
    ["Shelters to approve", count(shelters, (s) => s.approvalStatus === "PENDING"), "/admin/shelters", (shelters || []).some((s) => s.approvalStatus === "PENDING")],
    ["Registered users", users ? users.length : "–", "/admin/users"],
  ];

  return (
    <>
      <h1 className="admin-title">Dashboard</h1>
      <div className="stats">
        {stats.map(([label, value, to, attention]) => (
          <Link key={label} to={to} className={`stat ${attention ? "attention" : ""}`}>
            <span className="stat-value">{value}</span>
            <span className="stat-label">{label}</span>
          </Link>
        ))}
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Waiting for a decision</h2>
          <Link to="/admin/requests" className="text-link">Review all requests</Link>
        </div>
        {pending.length === 0 ? (
          <p className="muted">Nothing is waiting. New adoption requests will show up here.</p>
        ) : (
          <ul className="plain-list">
            {pending.slice(0, 6).map((r) => (
              <li key={r.id}>
                <span><strong>{petName(r.petId)}</strong> <span className="muted">requested {fmtDate(r.requestDate)}</span></span>
                <Badge value={r.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {[pets, requests, shelters, users].some((x) => x === null) && (
        <p className="muted small-note">Some figures show – because that service didn't respond.</p>
      )}
    </>
  );
}
