import { useState } from "react";
import { api, errMsg } from "../api.js";
import { Badge, Empty, ErrorNote, Field, Loading, Modal, useConfirm, useLoad, useToast } from "../components/ui.jsx";

const BLANK = { name: "", email: "", phone: "", address: "", description: "" };

export default function AdminShelters() {
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null);
  const { data: shelters, loading, error, reload } = useLoad(async () => (await api.get("/shelters")).data, []);

  const act = async (fn, okText, failText) => {
    try {
      await fn();
      toast(okText);
      reload();
    } catch (e) {
      toast(errMsg(e, failText), "error");
    }
  };

  const remove = async (s) => {
    const ok = await confirm({
      title: `Delete ${s.name}?`,
      body: "The shelter is removed from the site. Pets listed under it are not deleted.",
      confirmLabel: "Delete shelter",
      danger: true,
    });
    if (ok) act(() => api.delete(`/shelters/${s.id}`), `${s.name} deleted.`, "Could not delete the shelter.");
  };

  if (loading) return <Loading />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  return (
    <>
      <div className="admin-head">
        <h1 className="admin-title">Shelters</h1>
        <button className="btn primary" onClick={() => setEditing("new")}>Add a shelter</button>
      </div>
      {shelters.length === 0 ? (
        <Empty title="No shelters yet">Add a shelter so pets can be listed under it.</Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Shelter</th><th>Contact</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {shelters.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong>{s.description && <div className="muted small-note">{s.description}</div>}</td>
                  <td>
                    {s.email}
                    {s.phone && <div>{s.phone}</div>}
                    {s.address && <div className="muted small-note">{s.address}</div>}
                  </td>
                  <td><Badge value={s.approvalStatus || "PENDING"} /></td>
                  <td className="actions">
                    {s.approvalStatus !== "APPROVED" && (
                      <button className="btn primary small" onClick={() => act(() => api.put(`/shelters/${s.id}/approve`), `${s.name} approved.`, "Could not approve the shelter.")}>Approve</button>
                    )}
                    {s.approvalStatus !== "REJECTED" && (
                      <button className="btn ghost small" onClick={() => act(() => api.put(`/shelters/${s.id}/reject`), `${s.name} rejected.`, "Could not reject the shelter.")}>Reject</button>
                    )}
                    <button className="btn ghost small" onClick={() => setEditing(s)}>Edit</button>
                    <button className="btn danger-ghost small" onClick={() => remove(s)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <ShelterForm
          shelter={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </>
  );
}

function ShelterForm({ shelter, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(shelter ? { ...BLANK, ...Object.fromEntries(Object.entries(shelter).map(([k, v]) => [k, v ?? ""])) } : BLANK);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), address: form.address.trim(), description: form.description.trim() };
    try {
      if (shelter) await api.put(`/shelters/${shelter.id}`, body);
      else await api.post("/shelters", body);
      toast(shelter ? `${body.name} updated.` : `${body.name} added. Approve it to show it on the site.`);
      onSaved();
    } catch (err) {
      toast(errMsg(err, "Could not save the shelter."), "error");
      setBusy(false);
    }
  };

  return (
    <Modal title={shelter ? `Edit ${shelter.name}` : "Add a shelter"} onClose={onClose}>
      <form onSubmit={submit} className="form-grid">
        <div className="span2"><Field label="Name"><input required value={form.name} onChange={set("name")} /></Field></div>
        <Field label="Email"><input type="email" required value={form.email} onChange={set("email")} /></Field>
        <Field label="Phone"><input type="tel" value={form.phone} onChange={set("phone")} /></Field>
        <div className="span2"><Field label="Address"><input value={form.address} onChange={set("address")} /></Field></div>
        <div className="span2"><Field label="Description"><textarea rows={3} value={form.description} onChange={set("description")} /></Field></div>
        <div className="modal-actions span2">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? "Saving…" : shelter ? "Save changes" : "Add shelter"}</button>
        </div>
      </form>
    </Modal>
  );
}
