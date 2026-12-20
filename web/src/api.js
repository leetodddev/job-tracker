import { fetchAuthSession } from "aws-amplify/auth";

const BASE = import.meta.env.VITE_API_URL + "/api/applications";

async function request(url, options = {}) {
  const session = await fetchAuthSession();
  const token = session.tokens?.accessToken?.toString();
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.status === 204 ? null : res.json();
}

export const listApplications = () => request(BASE);
export const getApplication = (id) => request(`${BASE}/${id}`);
export const createApplication = (data) => request(BASE, { method: "POST", body: JSON.stringify(data) });
export const updateApplication = (id, data) => request(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteApplication = (id) => request(`${BASE}/${id}`, { method: "DELETE" });