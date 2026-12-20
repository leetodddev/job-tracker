import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listApplications } from "../api";
import { useAuth } from "../auth";

const FILTERS = ["All", "Applied", "Interviewing", "Offer", "Rejected", "Ghosted"];

const daysSince = (d) => (d ? Math.floor((Date.now() - new Date(d + "T00:00:00")) / 86400000) : 0);
const fmt = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—");

function followUp(app) {
  if (!["Applied", "Interviewing"].includes(app.status)) return null;
  const days = daysSince(app.lastStatusUpdate);
  if (days >= 14) return { label: `Overdue · ${days} days`, cls: "late" };
  if (days >= 7) return { label: "Follow up", cls: "due" };
  return null;
}

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  

  useEffect(() => {
    listApplications().then(setApps).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const count = (s) => apps.filter((a) => a.status === s).length;
  const due = apps.filter(followUp).length;
  const rows = apps
    .filter((a) => filter === "All" || a.status === filter)
    .map((a) => ({ ...a, fu: followUp(a) }))
    .sort((a, b) => (b.fu ? 1 : 0) - (a.fu ? 1 : 0));

  return (
    <main className="page">
      <section className="welcome">
        <div>
          <h1>Welcome back, {user?.name?.split(" ")[0]}</h1>
          <p>{due ? `You have ${due} application${due > 1 ? "s" : ""} that need a follow-up.` : "You're all caught up."}</p>
        </div>
        <Link to="/add" className="btn">+ Add application</Link>
      </section>

      <section className="stats">
        <div className="stat"><div className="label">Total applications</div><div className="value">{apps.length}</div></div>
        <div className="stat"><div className="label">Interviewing</div><div className="value">{count("Interviewing")}</div></div>
        <div className="stat"><div className="label">Offers</div><div className="value">{count("Offer")}</div></div>
        <div className="stat highlight"><div className="label">Follow-ups due</div><div className="value">{due}</div></div>
      </section>

      <section className="card">
        <div className="toolbar">
          {FILTERS.map((f) => (
            <button key={f} className={`pill ${f === filter ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        {loading && <div className="empty">Loading…</div>}
        {error && <div className="empty">Couldn't load applications: {error}</div>}
        {!loading && !error && rows.length === 0 && <div className="empty">No applications yet.</div>}

        {rows.length > 0 && (
          <table>
            <thead>
              <tr><th>Company &amp; role</th><th>Applied</th><th>Last update</th><th>Status</th><th>Follow-up</th></tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.jobId}>
                  <td><Link to={`/jobs/${a.jobId}`} className="role">{a.title}</Link><div className="company">{a.company}</div></td>
                  <td>{fmt(a.dateApplied)}</td>
                  <td>{fmt(a.lastStatusUpdate)}</td>
                  <td><span className={`badge ${a.status.toLowerCase()}`}>{a.status}</span></td>
                  <td>{a.fu ? <span className={`badge ${a.fu.cls}`}>{a.fu.label}</span> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}