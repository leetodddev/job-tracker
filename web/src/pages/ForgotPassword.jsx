import { useState } from "react";
import { Link } from "react-router-dom";
import { resetPassword, confirmResetPassword } from "aws-amplify/auth";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function sendCode(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await resetPassword({ username: email });
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    if (password !== confirm) return setError("Passwords don't match.");
    setError(null);
    setBusy(true);
    try {
      await confirmResetPassword({ username: email, confirmationCode: code, newPassword: password });
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-center">
      <div className="brand" style={{ color: "var(--navy)" }}><span>●</span> Job Tracker</div>

      {step === 1 && (
        <form className="form-card" onSubmit={sendCode}>
          <div><h1>Forgot your password?</h1><p className="sub">Enter your email and we'll send you a code to reset it.</p></div>
          <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          {error && <div className="form-error">{error}</div>}
          <button className="btn wide" disabled={busy}>{busy ? "Sending…" : "Send reset code"}</button>
        </form>
      )}

      {step === 2 && (
        <form className="form-card" onSubmit={savePassword}>
          <div><h1>Enter your code</h1><p className="sub">We sent a 6-digit code to <strong>{email}</strong>.</p></div>
          <label className="field">Reset code<input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value.trim())} required /></label>
          <label className="field">New password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required /></label>
          <label className="field">Confirm new password<input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required /></label>
          <p className="hint">At least 8 characters, with a number and a symbol.</p>
          {error && <div className="form-error">{error}</div>}
          <button className="btn wide" disabled={busy}>{busy ? "Saving…" : "Reset password"}</button>
        </form>
      )}

      {step === 3 && (
        <div className="form-card">
          <div><h1>Password updated</h1><p className="sub">You're all set. Sign in with your new password.</p></div>
          <Link to="/login" className="btn wide">Back to sign in</Link>
        </div>
      )}

      {step !== 3 && <Link to="/login" className="back">‹ Back to sign in</Link>}
    </main>
  );
}