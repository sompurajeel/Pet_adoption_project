import { useState } from "react";
import { api, errMsg, fmtAge } from "../api.js";
import { PetPhoto } from "../components/PetTag.jsx";
import { Badge, Empty, ErrorNote, Field, Loading, Modal, useConfirm, useLoad, useToast } from "../components/ui.jsx";

const BLANK = { name: "", species: "", breed: "", ageInMonths: "", gender: "", description: "", imageUrl: "", shelterId: "" };

export default function AdminPets() {
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null); // null | "new" | pet
  const [filter, setFilter] = useState("all");

  const { data, loading, error, reload } = useLoad(async () => {
    const [pets, shelters] = await Promise.all([
      api.get("/api/pets"),
      api.get("/shelters").catch(() => ({ data: [] })),
    ]);
    return { pets: pets.data, shelters: shelters.data };
  }, []);

  const act = async (fn, okText, failText) => {
    try {
      await fn();
      toast(okText);
      reload();
    } catch (e) {
      toast(errMsg(e, failText), "error");
    }
  };

  const remove = async (pet) => {
    const ok = await confirm({
      title: `Delete ${pet.name}?`,
      body: "This removes the listing for good. Existing adoption requests for this pet stay in the system.",
      confirmLabel: "Delete pet",
      danger: true,
    });
    if (ok) act(() => api.delete(`/api/pets/${pet.id}`), `${pet.name} deleted.`, "Could not delete the pet.");
  };

  const toggleStatus = (pet) => {
    const status = pet.status === "AVAILABLE" ? "ADOPTED" : "AVAILABLE";
    act(
      () => api.patch(`/api/pets/${pet.id}/status`, null, { params: { status } }),
      `${pet.name} marked as ${status.toLowerCase()}.`,
      "Could not change the status.",
    );
  };

  if (loading) return <Loading />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  const { pets, shelters } = data;
  const shelterName = (id) => shelters.find((s) => s.id === id)?.name || (id ? `Shelter #${id}` : "None");
  const shown = pets.filter((p) => filter === "all" || p.status === filter);

  return (
    <>
      <div className="admin-head">
        <h1 className="admin-title">Pets</h1>
        <button className="btn primary" onClick={() => setEditing("new")}>Add a pet</button>
      </div>
      <div className="tabs" role="tablist">
        {[["all", "All"], ["AVAILABLE", "Available"], ["ADOPTED", "Adopted"]].map(([v, label]) => (
          <button key={v} role="tab" aria-selected={filter === v} className={filter === v ? "on" : ""} onClick={() => setFilter(v)}>
            {label} <span className="count">{v === "all" ? pets.length : pets.filter((p) => p.status === v).length}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Empty title="No pets here yet">Use “Add a pet” to create the first listing.</Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th></th><th>Name</th><th>Details</th><th>Shelter</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <td><div className="thumb"><PetPhoto pet={p} /></div></td>
                  <td><strong>{p.name}</strong></td>
                  <td>{[p.species, p.breed, fmtAge(p.ageInMonths), p.gender].filter(Boolean).join(", ")}</td>
                  <td>{shelterName(p.shelterId)}</td>
                  <td><Badge value={p.status} /></td>
                  <td className="actions">
                    <button className="btn ghost small" onClick={() => setEditing(p)}>Edit</button>
                    <button className="btn ghost small" onClick={() => toggleStatus(p)}>
                      {p.status === "AVAILABLE" ? "Mark adopted" : "Mark available"}
                    </button>
                    <button className="btn danger-ghost small" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <PetForm
          pet={editing === "new" ? null : editing}
          shelters={shelters}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </>
  );
}

function PetForm({ pet, shelters, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(
    pet ? { ...BLANK, ...Object.fromEntries(Object.entries(pet).map(([k, v]) => [k, v ?? ""])) } : BLANK,
  );
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = {
      name: form.name.trim(),
      species: form.species.trim(),
      breed: form.breed.trim() || null,
      ageInMonths: form.ageInMonths === "" ? null : Number(form.ageInMonths),
      gender: form.gender || null,
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      shelterId: Number(form.shelterId),
    };
    try {
      if (pet) await api.put(`/api/pets/${pet.id}`, body);
      else await api.post("/api/pets", body);
      toast(pet ? `${body.name} updated.` : `${body.name} added.`);
      onSaved();
    } catch (err) {
      toast(errMsg(err, "Could not save the pet. Check the required fields."), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={pet ? `Edit ${pet.name}` : "Add a pet"} onClose={onClose}>
      <form onSubmit={submit} className="form-grid">
        <Field label="Name"><input required value={form.name} onChange={set("name")} /></Field>
        <Field label="Species"><input required list="species-options" value={form.species} onChange={set("species")} />
          <datalist id="species-options"><option>Dog</option><option>Cat</option><option>Rabbit</option><option>Bird</option></datalist>
        </Field>
        <Field label="Breed"><input value={form.breed} onChange={set("breed")} /></Field>
        <Field label="Age in months"><input type="number" min="0" value={form.ageInMonths} onChange={set("ageInMonths")} /></Field>
        <Field label="Sex">
          <select value={form.gender} onChange={set("gender")}>
            <option value="">Not listed</option><option>Male</option><option>Female</option>
          </select>
        </Field>
        <Field label="Shelter">
          <select required value={form.shelterId} onChange={set("shelterId")}>
            <option value="">Choose a shelter</option>
            {shelters.map((s) => (
              <option key={s.id} value={s.id}>{s.name}{s.approvalStatus !== "APPROVED" ? ` (${s.approvalStatus.toLowerCase()})` : ""}</option>
            ))}
          </select>
        </Field>
        <div className="span2"><Field label="Photo link" hint="Paste a link to a photo of this pet, or leave empty to show a photo of the breed."><input type="url" value={form.imageUrl} onChange={set("imageUrl")} /></Field></div>
        <div className="span2"><Field label="Description"><textarea rows={3} maxLength={1000} value={form.description} onChange={set("description")} /></Field></div>
        <div className="modal-actions span2">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? "Saving…" : pet ? "Save changes" : "Add pet"}</button>
        </div>
      </form>
    </Modal>
  );
}
