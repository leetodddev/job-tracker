import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createApplication, getApplication, updateApplication, uploadResume, checkResume } from "../api";

const STATUSES = ["Applied", "Interviewing", "Offer", "Rejected", "Ghosted"];
const EMPTY = {
  company: "", title: "", location: "", postingUrl: "", payLow: "", payHigh: "",
  dateApplied: new Date().toISOString().slice(0, 10), status: "Applied",
  recruiterName: "", recruiterEmail: "", notes: "",
};

export default function AddApplication() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [resume, setResume] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    getApplication(id)
      .then((a) => {
        const [payLow = "", payHigh = ""] = (a.payRange || "").split(" – ");
        setForm({
          company: a.company || "", title: a.title || "", location: a.location || "",
          postingUrl: a.postingUrl || "", payLow, payHigh, dateApplied: a.dateApplied || "",
          status: a.status || "Applied", recruiterName: a.recruiterName || "",
          recruiterEmail: a.recruiterEmail || "", notes: a.notes || "",
        });
      })
      .catch((e) => setError(e.message));
  }, [id, isEdit]);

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
    if (isEdit) {
      await updateApplication(id, body);
      if (resume) await uploadResume(id, resume);
      navigate(`/jobs/${id}`);
    } else {
      const created = await createApplication(body);
      if (resume) await uploadResume(created.jobId, resume);
      navigate("/");
    }
  } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const backTo = isEdit ? `/jobs/${id}` : "/";

  return (
    <main className="page narrow">
      <Link to={backTo} className="back">‹ {isEdit ? "Back to job details" : "All applications"}</Link>
      <div className="page-title">
        <h1>{isEdit ? "Edit application" : "Add application"}</h1>
        <p>{isEdit ? `${form.title} · ${form.company}` : "Fields marked * are required."}</p>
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
        <h2>Resume sent</h2>
        <label className="field">Upload the exact resume you sent (PDF or Word, up to 5 MB)
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            style={{ height: "auto", padding: 12 }}
            onChange={(e) => {
              const file = e.target.files[0];
              const problem = file && checkResume(file);
              setError(problem || null);
              setResume(problem ? null : file);
            }}
          />
        </label>
      </section>

        <section className="form-card">
          <label className="field full">Notes
            <textarea rows={4} value={form.notes} onChange={set("notes")} placeholder="Interview details, who you talked to, what to ask next…" />
          </label>
        </section>

        {error && <div className="form-error">{error}</div>}

        <div className="actions">
          <Link to={backTo} className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn" disabled={saving}>{saving ? "Saving…" : isEdit ? "Save changes" : "Add application"}</button>
        </div>
      </form>
    </main>
  );
}