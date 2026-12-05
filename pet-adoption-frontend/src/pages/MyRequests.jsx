import { useEffect } from "react";
import { api, errMsg, fmtDate } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Badge, Empty, ErrorNote, Loading, useConfirm, useLoad, useToast } from "../components/ui.jsx";
import { Link, go } from "../router.jsx";

export default function MyRequests() {
  const { user } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => {
    if (!user) go("/login");
  }, [user]);

  const { data, loading, error, reload } = useLoad(async () => {
    if (!user) return { requests: [], pets: {} };
    const [reqs, pets] = await Promise.all([
      api.get(`/api/adoption-requests/adopter/${user.id}`),
      api.get("/api/pets").catch(() => ({ data: [] })),
    ]);
    return {
      requests: [...reqs.data].sort((a, b) => b.id - a.id),
      pets: Object.fromEntries(pets.data.map((p) => [p.id, p])),
    };
  }, [user?.id]);

  const cancel = async (r, petName) => {
    const ok = await confirm({
      title: "Cancel this request?",
      body: `Your request for ${petName} will be withdrawn. You can send a new one later.`,
      confirmLabel: "Cancel request",
      danger: true,
    });
    if (!ok) return;
    try {
      await api.put(`/api/adoption-requests/${r.id}/cancel`);
      toast("Request cancelled.");
      reload();
    } catch (e) {
      toast(errMsg(e, "Could not cancel the request."), "error");
    }
  };

  if (!user) return null;
  const requests = data?.requests || [];

  return (
    <section className="section">
      <h1 className="page-title">My requests</h1>
      {loading && <Loading />}
      {error && <ErrorNote message={error} onRetry={reload} />}
      {!loading && !error && requests.length === 0 && (
        <Empty title="You haven't sent any requests yet">
          <Link to="/pets" className="text-link">Find a pet to meet</Link>
        </Empty>
      )}
      <ul className="request-list">
        {requests.map((r) => {
          const pet = data.pets[r.petId];
          const petName = pet?.name || `Pet #${r.petId}`;
          return (
            <li key={r.id} className="request">
              <div>
                <h3>{petName}</h3>
                <p className="muted">Sent {fmtDate(r.requestDate)}</p>
                {r.message && <p>“{r.message}”</p>}
                {r.reviewNote && (
                  <p className="review-note">
                    <strong>Shelter note:</strong> {r.reviewNote}
                  </p>
                )}
              </div>
              <div className="request-side">
                <Badge value={r.status} />
                {r.status === "PENDING" && (
                  <button className="btn ghost small" onClick={() => cancel(r, petName)}>
                    Cancel request
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
