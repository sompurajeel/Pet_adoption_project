import { useState } from "react";
import { api, errMsg, fmtDate } from "../api.js";
import { Badge, Empty, ErrorNote, Field, Loading, Modal, useLoad, useToast } from "../components/ui.jsx";

const TABS = ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "all"];

export default function AdminRequests() {
  const toast = useToast();
  const [tab, setTab] = useState("PENDING");
  const [review, setReview] = useState(null); // { request, action }

  const { data, loading, error, reload } = useLoad(async () => {
    const [requests, pets, users, shelters] = await Promise.all([
      api.get("/api/adoption-requests"),
      api.get("/api/pets").catch(() => ({ data: [] })),
      api.get("/api/users").catch(() => ({ data: [] })),
      api.get("/shelters").catch(() => ({ data: [] })),
    ]);
    const by = (list) => Object.fromEntries(list.data.map((x) => [x.id, x]));
    return { requests: [...requests.data].sort((a, b) => b.id - a.id), pets: by(pets), users: by(users), shelters: by(shelters) };
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  const { requests, pets, users, shelters } = data;
  const shown = requests.filter((r) => tab === "all" || r.status === tab);
  const label = (t) => (t === "all" ? "All" : t[0] + t.slice(1).toLowerCase());

  return (
    <>
      <h1 className="admin-title">Adoption requests</h1>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
            {label(t)} <span className="count">{t === "all" ? requests.length : requests.filter((r) => r.status === t).length}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Empty title={tab === "PENDING" ? "No requests are waiting" : "No requests in this view"}>
          New requests from adopters appear here for review.
        </Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Pet</th><th>Adopter</th><th>Shelter</th><th>Message</th><th>Sent</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td><strong>{pets[r.petId]?.name || `Pet #${r.petId}`}</strong></td>
                  <td>
                    {users[r.adopterId]?.name || `User #${r.adopterId}`}
                    {users[r.adopterId]?.email && <div className="muted small-note">{users[r.adopterId].email}</div>}
                  </td>
                  <td>{shelters[r.shelterId]?.name || `Shelter #${r.shelterId}`}</td>
                  <td className="cell-wide">{r.message || <span className="muted">No message</span>}
                    {r.reviewNote && <div className="review-note small-note"><strong>Note:</strong> {r.reviewNote}</div>}
                  </td>
                  <td>{fmtDate(r.requestDate)}</td>
                  <td><Badge value={r.status} /></td>
                  <td className="actions">
                    {r.status === "PENDING" ? (
                      <>
                        <button className="btn primary small" onClick={() => setReview({ request: r, action: "approve" })}>Approve</button>
                        <button className="btn danger-ghost small" onClick={() => setReview({ request: r, action: "reject" })}>Reject</button>
                      </>
                    ) : <span className="muted">Decided {fmtDate(r.decisionDate)}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {review && (
        <ReviewModal
          {...review}
          petName={pets[review.request.petId]?.name || `Pet #${review.request.petId}`}
          onClose={() => setReview(null)}
          onDone={(text) => {
            toast(text);
            setReview(null);
            reload();
          }}
        />
      )}
    </>
  );

}

function ReviewModal({ request, action, petName, onClose, onDone }) {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const approve = action === "approve";
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put(`/api/adoption-requests/${request.id}/${action}`, { reviewNote: note.trim() || null });
      // Inform the adopter after the decision is saved. A notification outage
      // should not turn a successful approval/rejection into a failed action.
      const notificationSent = await api.post("/api/notifications", {
        userId: request.adopterId,
        message: approve
          ? `Your adoption request for ${petName} has been approved.`
          : `Your adoption request for ${petName} was not approved. Please check the shelter note in My requests.`,
        type: "ADOPTION",
      }).then(() => true).catch(() => false);
      const decision = approve ? `Approved the request for ${petName}.` : `Rejected the request for ${petName}.`;
      onDone(notificationSent ? decision : `${decision} The decision was saved, but the adopter notification could not be sent. Check that Notification Service is running.`);
    } catch (err) {
      toast(errMsg(err, `Could not ${action} the request.`), "error");
      setBusy(false);
    }
  };
  return (
    <Modal title={`${approve ? "Approve" : "Reject"} request for ${petName}`} onClose={onClose} small>
      <form onSubmit={submit}>
        <Field label="Note to the adopter" hint="Optional. The adopter sees this under My requests.">
          <textarea rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className={`btn ${approve ? "primary" : "danger"}`} disabled={busy}>
            {busy ? "Saving…" : approve ? "Approve request" : "Reject request"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
