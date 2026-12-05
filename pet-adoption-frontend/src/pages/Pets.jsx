import { useMemo, useState } from "react";
import { api, errMsg, fmtAge } from "../api.js";
import { useAuth } from "../auth.jsx";
import PetTag, { PetPhoto } from "../components/PetTag.jsx";
import { Empty, ErrorNote, Field, Loading, Modal, useLoad, useToast } from "../components/ui.jsx";
import { Link } from "../router.jsx";

export default function Pets() {
  const { data, loading, error, reload } = useLoad(
    async () => (await api.get("/api/pets/search", { params: { status: "AVAILABLE" } })).data,
    [],
  );
  const [query, setQuery] = useState("");
  const [species, setSpecies] = useState("all");
  const [selected, setSelected] = useState(null);

  const pets = Array.isArray(data) ? data : [];
  const speciesList = useMemo(() => [...new Set(pets.map((p) => p.species).filter(Boolean))].sort(), [pets]);
  const shown = pets.filter((p) => {
    const text = `${p.name} ${p.breed || ""} ${p.description || ""}`.toLowerCase();
    return (species === "all" || p.species === species) && text.includes(query.trim().toLowerCase());
  });

  return (
    <section className="section">
      <h1 className="page-title">Find a pet</h1>
      <div className="filters">
        <input
          type="search"
          placeholder="Search by name or breed"
          aria-label="Search pets"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Species" value={species} onChange={(e) => setSpecies(e.target.value)}>
          <option value="all">All species</option>
          {speciesList.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span className="muted">{loading ? "" : `${shown.length} available`}</span>
      </div>

      {loading && <Loading text="Loading pets…" />}
      {error && <ErrorNote message={error} onRetry={reload} />}
      {!loading && !error && pets.length === 0 && (
        <Empty title="No pets are listed yet">Shelters add pets here as they arrive. Check back soon.</Empty>
      )}
      {!loading && pets.length > 0 && shown.length === 0 && (
        <Empty title="No pets match your search">Try a different name or choose all species.</Empty>
      )}

      <div className="tag-grid">
        {shown.map((p) => (
          <PetTag key={p.id} pet={p} onOpen={setSelected} />
        ))}
      </div>

      {!loading && shown.length > 0 && (
        <p className="muted photo-credit">
          Pets without their own photo show a typical example of their breed, from Wikipedia and Wikimedia Commons.
        </p>
      )}

      {selected && (
        <AdoptModal
          pet={selected}
          onClose={() => setSelected(null)}
          onSent={() => {
            setSelected(null);
            reload();
          }}
        />
      )}
    </section>
  );
}

function AdoptModal({ pet, onClose, onSent }) {
  const { user } = useAuth();
  const toast = useToast();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/api/adoption-requests", {
        petId: pet.id,
        adopterId: user.id,
        shelterId: pet.shelterId,
        message: message.trim() || null,
      });
      // Notification failure must not undo a successfully submitted adoption request.
      await api.post("/api/notifications", {
        userId: user.id,
        message: `Your adoption request for ${pet.name} was submitted successfully.`,
        type: "ADOPTION",
      }).catch(() => {});
      const adminIds = await api.get("/api/users/admin-ids")
        .then(({ data: ids }) => ids)
        .catch(() => []);
      await Promise.all(adminIds.map((adminId) => api.post("/api/notifications", {
        userId: adminId,
        message: `${user.name || "A user"} submitted an adoption request for ${pet.name}.`,
        type: "ADOPTION",
      }).catch(() => null)));
      toast(`Request sent for ${pet.name}. The shelter will review it.`);
      onSent();
    } catch (err) {
      toast(errMsg(err, "Could not send the request. You may already have one open for this pet."), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={pet.name} onClose={onClose}>
      <div className="adopt">
        <div className="adopt-photo">
          <PetPhoto pet={pet} />
        </div>
        <div>
          <p className="adopt-meta">
            {[pet.species, pet.breed, fmtAge(pet.ageInMonths), pet.gender].filter(Boolean).join(", ")}
          </p>
          <p>{pet.description || "The shelter hasn't added a description yet."}</p>
        </div>
      </div>
      {user ? (
        pet.shelterId ? (
          <form onSubmit={submit}>
            <Field label="Message to the shelter" hint="Optional. Share your home, experience with pets, or questions.">
              <textarea rows={4} value={message} maxLength={500} onChange={(e) => setMessage(e.target.value)} />
            </Field>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={onClose}>
                Cancel
              </button>
              <button className="btn primary" disabled={busy}>
                {busy ? "Sending…" : "Send adoption request"}
              </button>
            </div>
          </form>
        ) : (
          <p className="error-note">This listing has no shelter attached yet, so it can't take requests.</p>
        )
      ) : (
        <div className="login-prompt">
          <p>Log in or create an account to send an adoption request.</p>
          <Link to="/login" className="btn primary" onClick={onClose}>
            Log in
          </Link>
          <Link to="/register" className="btn ghost" onClick={onClose}>
            Create account
          </Link>
        </div>
      )}
    </Modal>
  );
}
