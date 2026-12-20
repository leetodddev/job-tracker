import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createApplication } from "../api";

const STATUSES = ["Applied", "Interviewing", "Offer", "Rejected", "Ghosted"];

export default function AddApplication() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    company: "", title: "", location: "", postingUrl: "",
    payLow: "", payHigh: "", dateApplied: new Date().toISOString().slice(0, 10),
    status: "Applied", recruiterName: "", recruiterEmail: "", notes: "",
  });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.title.trim()) {
      setError("Company and job title are required.");
      return;
    }
    const { payLow, payHigh, ...rest } = form;
    const payRange = payLow || payHigh ? `${payLow}${payLow && payHigh ? " – " : ""}${payHigh}` : null;
    const body = Object.fromEntries(Object.entries({ ...rest, payRange }).map(([k, v]) => [k, v === "" ? null : v]));

    setSaving(true);
    setError(null);
    try {
      await createApplication(body);
      navigate("/");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className="page narrow">
      <Link to="/" className="back">‹ All applications</Link>
      <div className="page-title">
        <h1>Add application</h1>
        <p>Fields marked * are required.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <section className="form-card">
          <h2>The job</h2>
          <div className="grid2">
            <label className="field">Company *<input value={form.company} onChange={set("company")} placeholder="e.g. Northwind Health" /></label>
            <label className="field">Job title *<input value={form.title} onChange={set("title")} placeholder="e.g. Senior Java Developer" /></label>
            <label className="field">Location<input value={form.location} onChange={set("location")} placeholder="City, state or Remote" /></label>
            <label className="field">Job posting link<input value={form.postingUrl} onChange={set("postingUrl")} placeholder="https://…" /></label>
            <label className="field">Pay range (low)<input value={form.payLow} onChange={set("payLow")} placeholder="$" /></label>
            <label className="field">Pay range (high)<input value={form.payHigh} onChange={set("payHigh")} placeholder="$" /></label>
          </div>
        </section>

        <section className="form-card">
          <h2>Where it stands</h2>
          <div className="grid2">
            <label className="field">Date applied *<input type="date" value={form.dateApplied} onChange={set("dateApplied")} /></label>
            <label className="field">Status
              <select value={form.status} onChange={set("status")}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          </div>
        </section>

        <section className="form-card">
          <h2>Recruiter</h2>
          <div className="grid2">
            <label className="field">Name<input value={form.recruiterName} onChange={set("recruiterName")} placeholder="Recruiter's name" /></label>
            <label className="field">Email<input type="email" value={form.recruiterEmail} onChange={set("recruiterEmail")} placeholder="name@company.com" /></label>
          </div>
        </section>

        <section className="form-card">
          <label className="field full">Notes
            <textarea rows={4} value={form.notes} onChange={set("notes")} placeholder="Interview details, who you talked to, what to ask next…" />
          </label>
        </section>

        {error && <div className="form-error">{error}</div>}

        <div className="actions">
          <Link to="/" className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn" disabled={saving}>{saving ? "Saving…" : "Add application"}</button>
        </div>
      </form>
    </main>
  );
}