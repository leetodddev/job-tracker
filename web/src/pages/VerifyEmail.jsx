import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { confirmSignUp, resendSignUpCode } from "aws-amplify/auth";
import { useAuth } from "../auth";

export default function VerifyEmail() {
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || "");
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await confirmSignUp({ username: email, confirmationCode: code });
      if (state?.password) {
        await login(email, state.password);
        navigate("/");
      } else {
        navigate("/login");
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    try {
      await resendSignUpCode({ username: email });
      setMessage("A new code is on its way.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-center">
      <div className="brand" style={{ color: "var(--navy)" }}><span>●</span> Job Tracker</div>
      <form className="form-card" onSubmit={handleSubmit}>
        <div>
          <h1>Check your email</h1>
          <p className="sub">We sent a 6-digit code to <strong>{email || "your email"}</strong>.</p>
        </div>
        {!state?.email && <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>}
        <label className="field">Verification code
          <input inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.trim())} style={{ fontSize: 22, letterSpacing: 8, textAlign: "center" }} required />
        </label>
        {error && <div className="form-error">{error}</div>}
        {message && <p className="center">{message}</p>}
        <button className="btn wide" disabled={busy}>{busy ? "Confirming…" : "Confirm email"}</button>
        <p className="center">Didn't get it? <button type="button" className="link-btn" onClick={resend}>Resend code</button></p>
      </form>
      <Link to="/login" className="back">‹ Back to sign in</Link>
    </main>
  );
}