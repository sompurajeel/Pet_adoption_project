import { api, errMsg } from "../api.js";
import { Badge, Empty, ErrorNote, Loading, useLoad, useToast } from "../components/ui.jsx";

export default function AdminHelpRequests() {
  const { data, loading, error, reload } = useLoad(async () => (await api.get("/help-requests/admin")).data, []);
  const toast = useToast();
  const act = async (id, action) => { try { await api.put(`/help-requests/${id}/${action}`); toast(`Help request ${action}d.`); reload(); } catch (e) { toast(errMsg(e, "Could not update request."), "error"); } };
  if (loading) return <Loading />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;
  return <><h1 className="admin-title">Pet help requests</h1><p className="muted">Review shelter requests before they appear on the public Help a Pet page.</p>
    {!data?.length ? <Empty title="No help requests yet">Requests submitted by shelters will appear here.</Empty> : <div className="table-wrap"><table><thead><tr><th>Pet</th><th>Shelter</th><th>Help needed</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.map(r => <tr key={r.id}><td><strong>{r.petName}</strong><div className="muted small-note">{r.description}</div></td><td>{r.shelter?.name}<div className="muted small-note">{r.shelter?.email}</div></td><td>{r.helpType}</td><td><Badge value={r.status} /></td><td className="actions">{r.status !== "APPROVED" && <button className="btn primary small" onClick={() => act(r.id, "approve")}>Approve</button>}{r.status !== "REJECTED" && <button className="btn ghost small" onClick={() => act(r.id, "reject")}>Reject</button>}</td></tr>)}</tbody></table></div>}</>;
}
