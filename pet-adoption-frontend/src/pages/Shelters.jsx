import { api } from "../api.js";
import { Empty, ErrorNote, Loading, useLoad } from "../components/ui.jsx";

export default function Shelters() {
  const { data, loading, error, reload } = useLoad(async () => (await api.get("/shelters")).data, []);
  const shelters = (Array.isArray(data) ? data : []).filter((s) => s.approvalStatus === "APPROVED");

  return (
    <section className="section">
      <h1 className="page-title">Shelters</h1>
      <p className="lede">Every shelter listed here has been approved by our team.</p>
      {loading && <Loading />}
      {error && <ErrorNote message={error} onRetry={reload} />}
      {!loading && !error && shelters.length === 0 && (
        <Empty title="No approved shelters yet">Shelters appear here once an administrator approves them.</Empty>
      )}
      <div className="shelter-grid">
        {shelters.map((s) => (
          <article className="shelter" key={s.id}>
            <h3>{s.name}</h3>
            {s.description && <p>{s.description}</p>}
            <ul>
              {s.address && <li>{s.address}</li>}
              {s.phone && <li>{s.phone}</li>}
              {s.email && (
                <li>
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </li>
              )}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
