import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getApplication, updateApplication, deleteApplication, getResumeUrl, uploadResume, checkResume } from "../api";

const STATUSES = ["Applied", "Interviewing", "Offer", "Rejected", "Ghosted"];
const fmt = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");
const daysSince = (d) => (d ? Math.floor((Date.now() - new Date(d + "T00:00:00")) / 86400000) : 0);
const fullUrl = (u) => (u.startsWith("http") ? u : `https://${u}`);

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getApplication(id).then(setApp).catch((e) => setError(e.message));
  }, [id]);

  async function changeStatus(e) {
    setSaving(true);
    try {
      setApp(await updateApplication(id, { status: e.target.value }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete ${app.title} at ${app.company}?`)) return;
    await deleteApplication(id);
    navigate("/");
  }

  async function viewResume() {
  const tab = window.open("", "_blank");
  const { url } = await getResumeUrl(id);
  tab.location = url;
}

async function replaceResume(e) {
  const file = e.target.files[0];
  if (!file) return;
  const problem = checkResume(file);
  if (problem) return setError(problem);
  setSaving(true);
  try {
    await uploadResume(id, file);
    setApp(await getApplication(id));
  } catch (err) {
    setError(err.message);
  } finally {
    setSaving(false);
  }
}

  if (error) return <main className="page"><Link to="/" className="back">‹ All applications</Link><div className="empty">Something went wrong: {error}</div></main>;
  if (!app) return <main className="page"><div className="empty">Loading…</div></main>;

  const days = daysSince(app.lastStatusUpdate);
  const needsFollowUp = ["Applied", "Interviewing"].includes(app.status) && days >= 7;

  return (
    <main className="page">
      <Link to="/" className="back">‹ All applications</Link>

      <section className="detail-head">
        <div>
          <h1>{app.title} <span className={`badge ${app.status.toLowerCase()}`}>{app.status}</span></h1>
          <p className="sub">{app.company}{app.location ? ` · ${app.location}` : ""}</p>
        </div>
        <div className="head-actions">
          <Link to={`/edit/${id}`} className="btn-ghost">Edit</Link>
          <label className="field">Update status
            <select value={app.status} onChange={changeStatus} disabled={saving}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
      </section>

      {needsFollowUp && (
        <section className="alert">
          <div>
            <strong>Follow-up {days >= 14 ? "overdue" : "due"}</strong>
            <span>No status change in {days} days.{app.recruiterName ? ` A quick note to ${app.recruiterName} could move this along.` : ""}</span>
          </div>
          {app.recruiterEmail && <a className="btn" href={`mailto:${app.recruiterEmail}`}>Email {app.recruiterName || "recruiter"}</a>}
        </section>
      )}

      <div className="columns">
        <div className="main">
          <section className="form-card">
            <h2>Application details</h2>
            <div className="grid2 info">
              <div><div className="k">Date applied</div><div className="v">{fmt(app.dateApplied)}</div></div>
              <div><div className="k">Last status update</div><div className="v">{fmt(app.lastStatusUpdate)}</div></div>
              <div><div className="k">Pay range</div><div className="v">{app.payRange || "—"}</div></div>
              <div><div className="k">Job posting</div><div className="v">{app.postingUrl ? <a href={fullUrl(app.postingUrl)} target="_blank" rel="noreferrer">View posting ↗</a> : "—"}</div></div>
            </div>
          </section>

          <section className="form-card">
            <h2>Notes</h2>
            <p className="notes">{app.notes || "No notes yet."}</p>
          </section>
        </div>

        <aside>
          <section className="form-card info">
            <h2>Recruiter</h2>
            <div className="v">{app.recruiterName || "—"}</div>
            {app.recruiterEmail && <a href={`mailto:${app.recruiterEmail}`}>{app.recruiterEmail}</a>}
          </section>

          <section className="form-card info">
          <h2>Resume sent</h2>
          {app.resumeFileName ? <div className="v">{app.resumeFileName}</div> : <p className="notes">No resume uploaded.</p>}
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            {app.resumeFileName && <button className="btn-ghost" onClick={viewResume}>View</button>}
            <label className="btn-ghost" style={{ cursor: "pointer" }}>
              {saving ? "Uploading…" : app.resumeFileName ? "Replace" : "Upload"}
              <input type="file" accept=".pdf,.doc,.docx" hidden onChange={replaceResume} />
            </label>
          </div>
        </section>
        
          <button className="btn-danger" onClick={handleDelete}>Delete application</button>
        </aside>
      </div>
    </main>
  );
}
