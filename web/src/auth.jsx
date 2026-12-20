import { createContext, useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser, fetchUserAttributes, signIn, signOut } from "aws-amplify/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadUser() {
    try {
      await getCurrentUser();
      const attrs = await fetchUserAttributes();
      setUser({ name: attrs.name || attrs.email, email: attrs.email });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadUser(); }, []);

  async function login(email, password) {
    const result = await signIn({ username: email, password });
    if (result.isSignedIn) await loadUser();
    return result;
  }

  async function logout() {
    await signOut();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="empty">Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}