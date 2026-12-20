const BASE = import.meta.env.VITE_API_URL + "/api/applications";

async function request(url, options = {}) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.status === 204 ? null : res.json();
}

export const listApplications = () => request(BASE);
export const getApplication = (id) => request(`${BASE}/${id}`);
export const createApplication = (data) => request(BASE, { method: "POST", body: JSON.stringify(data) });
export const updateApplication = (id, data) => request(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteApplication = (id) => request(`${BASE}/${id}`, { method: "DELETE" });