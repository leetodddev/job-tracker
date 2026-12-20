import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signUp } from "aws-amplify/auth";
import { useAuth } from "../auth";

export default function Login() {
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const isSignUp = mode === "signup";

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isSignUp) {
        await signUp({ username: email, password, options: { userAttributes: { email, name } } });
        navigate("/verify", { state: { email, password } });
      } else {
        const result = await login(email, password);
        if (result.isSignedIn) navigate("/");
        else if (result.nextStep?.signInStep === "CONFIRM_SIGN_UP") navigate("/verify", { state: { email, password } });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-brand">
        <div className="brand"><span>●</span> Job Tracker</div>
        <div>
          <h2>Every application.<br />Every follow-up.<br /><span>One place.</span></h2>
          <p>Track where each job stands, keep the exact resume you sent, and get a nudge when it's time to follow up.</p>
        </div>
        <p style={{ fontSize: 13 }}>Built with React, Spring Boot and AWS</p>
      </section>

      <section className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <h1>{isSignUp ? "Create your account" : "Welcome back"}</h1>
            <p className="sub">{isSignUp ? "Start tracking your job search in minutes." : "Sign in to see your applications."}</p>
          </div>
          {isSignUp && <label className="field">Full name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>}
          <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></label>
          <label className="field">
            <span style={{ display: "flex", justifyContent: "space-between" }}>
              Password {!isSignUp && <Link to="/forgot">Forgot password?</Link>}
            </span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isSignUp ? "new-password" : "current-password"} required />
          </label>
          {isSignUp && <p className="hint">At least 8 characters, with a number and a symbol.</p>}
          {error && <div className="form-error">{error}</div>}
          <button className="btn wide" disabled={busy}>{busy ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}</button>
          <p className="center">
            {isSignUp ? "Already have an account?" : "New here?"}{" "}
            <button type="button" className="link-btn" onClick={() => { setMode(isSignUp ? "signin" : "signup"); setError(null); }}>
              {isSignUp ? "Sign in" : "Create an account"}
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}