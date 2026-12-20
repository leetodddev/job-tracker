import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { AuthProvider, RequireAuth, useAuth } from "./auth";
import Applications from "./pages/Applications";
import AddApplication from "./pages/AddApplication";
import JobDetail from "./pages/JobDetail";
import Login from "./pages/Login";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";

function Shell({ children }) {
  const { user, logout } = useAuth();
  return (
    <RequireAuth>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand"><span>●</span> Job Tracker</Link>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="link-btn" style={{ color: "#B9DCEB" }} onClick={logout}>Sign out</button>
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
          </div>
        </div>
      </header>
      {children}
    </RequireAuth>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/verify" element={<VerifyEmail />} />
          <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/" element={<Shell><Applications /></Shell>} />
          <Route path="/add" element={<Shell><AddApplication /></Shell>} />
          <Route path="/jobs/:id" element={<Shell><JobDetail /></Shell>} />
          <Route path="/edit/:id" element={<Shell><AddApplication /></Shell>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}