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

export const getResumeUrl = (id) => request(`${BASE}/${id}/resume`);

export async function uploadResume(id, file) {
  const { uploadUrl } = await request(`${BASE}/${id}/resume/upload-url`, {
    method: "POST",
    body: JSON.stringify({ fileName: file.name, contentType: file.type }),
  });
  const res = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
}

export function checkResume(file) {
  const ok = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
  if (!ok.includes(file.type)) return "Please choose a PDF or Word file.";
  if (file.size > 5 * 1024 * 1024) return "File must be 5 MB or smaller.";
  return null;
}