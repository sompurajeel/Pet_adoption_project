import { useState } from "react";
import { api, errMsg } from "../api.js";
import { Empty, ErrorNote, Loading, useLoad } from "../components/ui.jsx";

const blank = { shelterId: "", petName: "", imageUrl: "", helpType: "Medical care", description: "" };

export default function HelpPets() {
  const { data: requests, loading, error, reload } = useLoad(async () => (await api.get("/help-requests")).data, []);
  const { data: shelters } = useLoad(async () => (await api.get("/shelters")).data, []);
  const [form, setForm] = useState(blank);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      await api.post("/help-requests", { ...form, shelterId: Number(form.shelterId) });
      setForm(blank); setMessage("Your request has been submitted for admin review. It will appear after approval.");
    } catch (e) { setMessage(errMsg(e, "Could not submit the request.")); }
    finally { setBusy(false); }
  };
  return <section className="section">
    <div className="help-hero"><span className="help-eyebrow">COMMUNITY CARE · REAL IMPACT</span><h1 className="page-title">A little help can change a life.</h1><p className="lede">Meet pets who need extra care. Contact their shelter directly to offer money, food, medicines, or other supplies.</p></div>
    {loading && <Loading />}{error && <ErrorNote message={error} onRetry={reload} />}
    {!loading && !error && requests?.length === 0 && <Empty title="No active help requests right now">Please check back soon. Shelters can submit a request below.</Empty>}
    <div className="help-grid">{(requests || []).map((item) => <article className="help-card" key={item.id}>
      <div className="help-image">{item.imageUrl ? <img src={item.imageUrl} alt={item.petName} /> : <span>🐾</span>}</div>
      <div className="help-card-body"><span className="help-type">{item.helpType}</span><h2>{item.petName}</h2><p>{item.description}</p><div className="help-shelter"><strong>{item.shelter?.name}</strong><span>{item.shelter?.address}</span></div>
        {(item.shelter?.phone || item.shelter?.email) && <div className="help-contact"><strong>Contact information</strong>{item.shelter?.phone && <span>Phone: {item.shelter.phone}</span>}{item.shelter?.email && <span>Email: {item.shelter.email}</span>}</div>}
      </div></article>)}</div>
    <div className="help-submit"><div><span className="help-eyebrow">FOR APPROVED SHELTERS</span><h2>Have a pet who needs help?</h2><p className="muted">Share the situation and the kind of support needed. An administrator will review your request before it is published.</p></div>
      <form className="form-grid" onSubmit={submit}>
        <label className="field span2"><span className="field-label">Shelter</span><select required value={form.shelterId} onChange={set("shelterId")}><option value="">Choose your approved shelter</option>{(shelters || []).filter(s => s.approvalStatus === "APPROVED").map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label className="field"><span className="field-label">Pet name</span><input required value={form.petName} onChange={set("petName")} placeholder="e.g. Bruno" /></label>
        <label className="field"><span className="field-label">Help needed</span><select value={form.helpType} onChange={set("helpType")}><option>Medical care</option><option>Food and supplies</option><option>Rescue support</option><option>General support</option></select></label>
        <label className="field span2"><span className="field-label">Pet photo URL (optional)</span><input type="url" value={form.imageUrl} onChange={set("imageUrl")} placeholder="https://..." /></label>
        <label className="field span2"><span className="field-label">Describe the situation and what is needed</span><textarea required rows="4" value={form.description} onChange={set("description")} placeholder="Explain the pet's condition and how people can help..." /></label>
        {message && <p className="span2 form-error">{message}</p>}
        <div className="span2"><button className="btn primary" disabled={busy || !(shelters || []).some(s => s.approvalStatus === "APPROVED")}>{busy ? "Submitting…" : "Submit for review"}</button></div>
      </form>
    </div>
  </section>;
}
